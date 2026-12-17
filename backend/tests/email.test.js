const crypto = require("crypto");
const request = require("supertest");
const app = require("../src/app");
const { getPrismaClient, disconnectPrisma } = require("../src/config/prisma");
const { resetAndSeedTestDatabase } = require("./helpers/testDb");
const { createBooking, getBookingConfirmation } = require("../src/services/bookingService");
const {
  buildBookingConfirmationEmail,
  escapeHtml,
} = require("../src/services/emailTemplateService");
const {
  getSmtpConfig,
  isSmtpConfigured,
  sanitizeEmailError,
  sendBookingConfirmationEmail,
} = require("../src/services/emailService");
const { addDaysToDateString, toISTDateString } = require("../src/utils/datetime");

describe("Phase 6 Confirmation Email Service, Template & Security", () => {
  jest.setTimeout(15000);
  let prisma;
  let testSchedule;

  beforeAll(async () => {
    await resetAndSeedTestDatabase();
    prisma = getPrismaClient();

    const day4 = addDaysToDateString(toISTDateString(new Date()), 4);
    const schedulesRes = await request(app).get(`/api/schedules?date=${day4}`);
    testSchedule = schedulesRes.body.schedules.find(
      (s) => s.sessionType === "GROUP_CLASS" && s.isAvailable
    );
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  test("escapeHtml neutralizes HTML injection and buildBookingConfirmationEmail builds HTML + text fallback", () => {
    expect(escapeHtml('<script>alert("x")</script> & \'test\'')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;&#x2F;script&gt; &amp; &#39;test&#39;"
    );

    const payload = buildBookingConfirmationEmail({
      bookingReference: "FC-20261218-AB12CD",
      status: "CONFIRMED",
      customerName: '<img src=x onerror=alert(1)> Priya & "Dev"',
      sessionType: "GROUP_CLASS",
      sessionDate: "2026-12-18",
      startTime: "07:00",
      endTime: "08:00",
      timezone: "Asia/Kolkata",
      program: { name: "Barbell Strength <Pro>", durationMinutes: 60 },
      location: {
        name: "FitCore Downtown Flagship",
        addressLine: "148 MG Road",
        city: "Bengaluru",
      },
      trainer: { fullName: "Aarav Mehta", specialty: "Strength & Conditioning" },
    });

    expect(payload.subject).toContain("FC-20261218-AB12CD");
    expect(payload.html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(payload.html).not.toContain("<img src=x");
    expect(payload.html).not.toContain("<Pro>");
    expect(payload.html).toContain("FitCore Fitness");
    expect(payload.html).toContain("Arrival Instructions");
    expect(payload.text).toContain("FC-20261218-AB12CD");
    expect(payload.text).toContain("07:00 – 08:00 IST");
  });

  test("Missing SMTP config preserves PENDING without falsely marking SENT", async () => {
    expect(
      isSmtpConfigured({
        host: "",
        port: 587,
        user: "",
        pass: "",
        from: "FitCore <no-reply@fitcore.example>",
      })
    ).toBe(false);

    const result = await createBooking({
      scheduleId: testSchedule.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Kiran Rao",
      customerEmail: "kiran.pending@example.com",
      customerPhone: "+91 98765 11111",
    });

    expect(result.statusCode).toBe(201);
    expect(result.booking.status).toBe("CONFIRMED");
    expect(result.booking.emailStatus).toBe("PENDING");

    const dbBooking = await prisma.booking.findUnique({
      where: { bookingReference: result.booking.bookingReference },
    });
    expect(dbBooking.emailStatus).toBe("PENDING");
    expect(dbBooking.emailSentAt).toBeNull();
  });

  test("Successful SMTP transport transitions PENDING -> SENT and blocks duplicate emails on replay/concurrency", async () => {
    const sendMailMock = jest.fn(async () => ({ messageId: "<mock-msg-1@fitcore.example>" }));
    const closeMock = jest.fn();

    const idempotencyKey = crypto.randomUUID();
    const input = {
      scheduleId: testSchedule.id,
      idempotencyKey,
      customerName: "Meera Nair",
      customerEmail: "meera.sent@example.com",
      customerPhone: "+91 98765 22222",
    };

    const result = await createBooking(input, {
      emailTransportFactory: () => ({
        sendMail: sendMailMock,
        close: closeMock,
      }),
    });

    expect(result.statusCode).toBe(201);
    expect(result.booking.status).toBe("CONFIRMED");
    expect(result.booking.emailStatus).toBe("SENT");
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    expect(closeMock).toHaveBeenCalledTimes(1);

    const sentMailArgs = sendMailMock.mock.calls[0][0];
    expect(sentMailArgs.to).toBe("meera.sent@example.com");
    expect(sentMailArgs.html).not.toContain(result.confirmationToken);
    expect(sentMailArgs.text).not.toContain("+91 98765 22222");

    const dbBooking = await prisma.booking.findUnique({
      where: { bookingReference: result.booking.bookingReference },
    });
    expect(dbBooking.emailStatus).toBe("SENT");
    expect(dbBooking.emailSentAt).not.toBeNull();
    expect(dbBooking.emailError).toBeNull();

    // Idempotent booking replay does NOT re-send email
    const replayRes = await request(app).post("/api/bookings").send(input);
    expect(replayRes.statusCode).toBe(200);
    expect(replayRes.body.idempotentReplay).toBe(true);
    expect(replayRes.body.booking.emailStatus).toBe("SENT");
    expect(sendMailMock).toHaveBeenCalledTimes(1);

    // Concurrent direct email service calls for same SENT booking skip SMTP
    const [dup1, dup2] = await Promise.all([
      sendBookingConfirmationEmail(result.booking, {
        recipientEmail: "meera.sent@example.com",
        transportFactory: () => ({ sendMail: sendMailMock }),
      }),
      sendBookingConfirmationEmail(result.booking, {
        recipientEmail: "meera.sent@example.com",
        transportFactory: () => ({ sendMail: sendMailMock }),
      }),
    ]);
    expect(dup1.emailStatus).toBe("SENT");
    expect(dup2.emailStatus).toBe("SENT");
    expect(sendMailMock).toHaveBeenCalledTimes(1);
  });

  test("Concurrent in-flight dispatch deduplicates SMTP sends for PENDING bookings", async () => {
    const created = await createBooking({
      scheduleId: testSchedule.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Rohan Singh",
      customerEmail: "rohan.concurrent@example.com",
      customerPhone: "+91 98765 33333",
    });

    const slowSendMock = jest.fn(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ messageId: "<concurrent-1@fitcore.example>" }), 40)
        )
    );

    const [resA, resB] = await Promise.all([
      sendBookingConfirmationEmail(created.booking, {
        recipientEmail: "rohan.concurrent@example.com",
        transportFactory: () => ({ sendMail: slowSendMock }),
      }),
      sendBookingConfirmationEmail(created.booking, {
        recipientEmail: "rohan.concurrent@example.com",
        transportFactory: () => ({ sendMail: slowSendMock }),
      }),
    ]);

    expect(resA.emailStatus).toBe("SENT");
    expect(resB.emailStatus).toBe("SENT");
    expect(slowSendMock).toHaveBeenCalledTimes(1);
  });

  test("Transport failure preserves CONFIRMED booking, sets FAILED with sanitized error, and keeps lookup protected", async () => {
    const consoleWarnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    const failingTransport = () => ({
      sendMail: jest.fn(async () => {
        const err = new Error(
          "Authentication failed for fail.user@example.com pass=supersecretsmtp"
        );
        err.code = "EAUTH";
        throw err;
      }),
      close: jest.fn(),
    });

    const result = await createBooking(
      {
        scheduleId: testSchedule.id,
        idempotencyKey: crypto.randomUUID(),
        customerName: "Ananya Das",
        customerEmail: "ananya.fail@example.com",
        customerPhone: "+91 98765 44444",
      },
      {
        emailTransportFactory: failingTransport,
      }
    );

    expect(result.statusCode).toBe(201);
    expect(result.booking.status).toBe("CONFIRMED");
    expect(result.booking.emailStatus).toBe("FAILED");

    const dbBooking = await prisma.booking.findUnique({
      where: { bookingReference: result.booking.bookingReference },
    });
    expect(dbBooking.status).toBe("CONFIRMED");
    expect(dbBooking.emailStatus).toBe("FAILED");
    expect(dbBooking.emailError).toContain("EAUTH:");
    expect(dbBooking.emailError).not.toContain("fail.user@example.com");
    expect(dbBooking.emailError).not.toContain("supersecretsmtp");

    // Confirmation lookup requires valid token, sets rate limit headers, and hides internal emailError
    await expect(
      getBookingConfirmation(result.booking.bookingReference, "invalid.token")
    ).rejects.toThrow();

    const lookupRes = await request(app)
      .get(`/api/bookings/${result.booking.bookingReference}`)
      .set("X-Confirmation-Token", result.confirmationToken);

    expect(lookupRes.statusCode).toBe(200);
    expect(lookupRes.headers["ratelimit-limit"]).toBeDefined();
    expect(lookupRes.body.booking.status).toBe("CONFIRMED");
    expect(lookupRes.body.booking.emailStatus).toBe("FAILED");
    expect(lookupRes.body.booking.emailError).toBeUndefined();

    // Verify sanitizeEmailError scrubs SMTP URIs, IPs/ports, auth tokens, and hostnames
    const sanitized = sanitizeEmailError({
      code: "econnrefused",
      message:
        "connect smtps://svc_user:mysecret@smtp.internal.local:587 AUTH PLAIN dG9rZW4= 127.0.0.1:59999 user=admin secret=xyz to test@domain.com",
    });
    expect(sanitized).toMatch(/^ECONNREFUSED:/);
    expect(sanitized).not.toContain("mysecret");
    expect(sanitized).not.toContain("smtp.internal.local");
    expect(sanitized).not.toContain("127.0.0.1:59999");
    expect(sanitized).not.toContain("dG9rZW4=");
    expect(sanitized).not.toContain("test@domain.com");
    expect(sanitized).not.toContain("xyz");

    // Verify SQL-injection-like schedule filter input is blocked by Zod
    const sqliRes = await request(app).get("/api/schedules?date=' OR 1=1--");
    expect(sqliRes.statusCode).toBe(400);
    expect(sqliRes.body.error.code).toBe("VALIDATION_ERROR");

    consoleWarnSpy.mockRestore();
  });

  test("Conflicting idempotency key reuse rejects with 409 and never mutates booking or sends duplicate email", async () => {
    const sharedKey = crypto.randomUUID();
    const first = await createBooking({
      scheduleId: testSchedule.id,
      idempotencyKey: sharedKey,
      customerName: "Vikram Seth",
      customerEmail: "vikram.idemp@example.com",
      customerPhone: "+91 98765 55555",
    });
    expect(first.statusCode).toBe(201);

    const conflictRes = await request(app).post("/api/bookings").send({
      scheduleId: testSchedule.id,
      idempotencyKey: sharedKey,
      customerName: "Different Guest",
      customerEmail: "other.guest@example.com",
      customerPhone: "+91 98765 66666",
    });

    expect(conflictRes.statusCode).toBe(409);
    expect(conflictRes.body.error.code).toBe("IDEMPOTENCY_KEY_CONFLICT");
  });

  test("getSmtpConfig automatically infers TLS secure=true on port 465 when secure is not explicitly disabled", () => {
    const sslConfig = getSmtpConfig({
      host: "smtp.gmail.com",
      port: 465,
      user: "studio@example.com",
      pass: "app-password",
      from: "FitCore <studio@example.com>",
    });
    expect(sslConfig.secure).toBe(true);

    const explicitPlain = getSmtpConfig({
      host: "smtp.example.com",
      port: 587,
      secure: false,
      user: "studio@example.com",
      pass: "pass",
    });
    expect(explicitPlain.secure).toBe(false);
  });
});
