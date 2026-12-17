const request = require("supertest");
const app = require("../src/app");
const env = require("../src/config/env");
const { getPrismaClient, disconnectPrisma } = require("../src/config/prisma");
const { resetAndSeedTestDatabase } = require("./helpers/testDb");
const {
  ensureRollingSchedules,
  ensureScheduleHorizonIfNeeded,
  resetHorizonCheckCache,
} = require("../src/services/scheduleMaintenanceService");
const { addDaysToDateString, toISTDateString } = require("../src/utils/datetime");

describe("Schedule Lifecycle Maintenance & CORS Security", () => {
  jest.setTimeout(15000);
  let prisma;

  beforeAll(async () => {
    await resetAndSeedTestDatabase();
    prisma = getPrismaClient();
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  test("ensureRollingSchedules tops up shifted future window without duplicating or altering existing bookings", async () => {
    const beforeBookings = await prisma.booking.count();
    const beforeSchedules = await prisma.sessionSchedule.count();

    // Simulate 16 days in the future so day +15 and +16 need generation while existing slots remain untouched
    const futureBase = addDaysToDateString(toISTDateString(new Date()), 16);
    const result = await ensureRollingSchedules(prisma, {
      baseDateStr: futureBase,
      daysCount: 3,
      markDemoFullDayTwo: false,
    });

    expect(result.schedulesCreated).toBe(36); // 3 days * 12 templates
    expect(await prisma.sessionSchedule.count()).toBe(beforeSchedules + 36);
    expect(await prisma.booking.count()).toBe(beforeBookings);

    // Re-running with same future base creates 0 duplicates
    const secondRun = await ensureRollingSchedules(prisma, {
      baseDateStr: futureBase,
      daysCount: 3,
      markDemoFullDayTwo: false,
    });
    expect(secondRun.schedulesCreated).toBe(0);
  });

  test("ensureScheduleHorizonIfNeeded is idempotent when horizon is already covered", async () => {
    resetHorizonCheckCache();
    const check = await ensureScheduleHorizonIfNeeded(prisma, {
      minHorizonDays: 10,
      daysCount: 14,
      force: true,
    });
    expect(check.checked).toBe(true);
    expect(check.schedulesCreated).toBe(0);
  });

  test("CORS middleware permits configured FRONTEND_ORIGINS and blocks unknown origins with 403", async () => {
    const allowedOrigin = env.FRONTEND_ORIGINS[0];

    const allowedRes = await request(app)
      .get("/api/health")
      .set("Origin", allowedOrigin);
    expect(allowedRes.statusCode).toBe(200);
    expect(allowedRes.headers["access-control-allow-origin"]).toBe(allowedOrigin);

    const blockedRes = await request(app)
      .get("/api/health")
      .set("Origin", "https://untrusted.example.com");
    expect(blockedRes.statusCode).toBe(403);
    expect(blockedRes.body.error.code).toBe("CORS_FORBIDDEN");
  });
});
