const request = require("supertest");
const app = require("../src/app");
const { getPrismaClient, disconnectPrisma } = require("../src/config/prisma");
const { seedDatabase } = require("../prisma/seed");
const { resetAndSeedTestDatabase } = require("./helpers/testDb");
const { addDaysToDateString, toISTDateString } = require("../src/utils/datetime");

describe("Catalog & Schedule Endpoints", () => {
  jest.setTimeout(15000);
  beforeAll(async () => {
    await resetAndSeedTestDatabase();
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  test("GET /api/programs returns all 4 active programs and supports category & sessionType filters", async () => {
    const allRes = await request(app).get("/api/programs");
    expect(allRes.statusCode).toBe(200);
    expect(allRes.body.count).toBe(4);

    const yogaRes = await request(app).get("/api/programs?category=YOGA");
    expect(yogaRes.statusCode).toBe(200);
    expect(yogaRes.body.programs).toHaveLength(1);
    expect(yogaRes.body.programs[0].category).toBe("YOGA");

    const oneOnOneRes = await request(app).get(
      "/api/programs?sessionType=ONE_ON_ONE"
    );
    expect(oneOnOneRes.statusCode).toBe(200);
    expect(oneOnOneRes.body.programs.every((p) => p.supportsOneOnOne)).toBe(true);
    expect(
      oneOnOneRes.body.programs.some((p) => p.category === "CARDIO")
    ).toBe(false);
  });

  test("GET /api/locations returns all 3 FitCore studio locations with active trainer counts", async () => {
    const res = await request(app).get("/api/locations");
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(3);
    expect(res.body.locations.every((loc) => loc.activeTrainersCount === 2)).toBe(
      true
    );
  });

  test("GET /api/trainers returns 6 trainers and filters by locationId and programId", async () => {
    const allRes = await request(app).get("/api/trainers");
    expect(allRes.statusCode).toBe(200);
    expect(allRes.body.count).toBe(6);

    const locId = allRes.body.trainers[0].location.id;
    const byLocRes = await request(app).get(`/api/trainers?locationId=${locId}`);
    expect(byLocRes.statusCode).toBe(200);
    expect(byLocRes.body.trainers).toHaveLength(2);
    expect(
      byLocRes.body.trainers.every((trainer) => trainer.location.id === locId)
    ).toBe(true);

    const progRes = await request(app).get("/api/programs?category=YOGA");
    const yogaId = progRes.body.programs[0].id;
    const byProgRes = await request(app).get(`/api/trainers?programId=${yogaId}`);
    expect(byProgRes.statusCode).toBe(200);
    expect(byProgRes.body.trainers).toHaveLength(2);
  });

  test("GET /api/schedules filters accurately, includes full slots with 0 remaining, and returns empty array for unmatched date", async () => {
    const [progRes, locRes] = await Promise.all([
      request(app).get("/api/programs?category=STRENGTH"),
      request(app).get("/api/locations"),
    ]);

    const strengthProgram = progRes.body.programs[0];
    const downtown = locRes.body.locations.find(
      (l) => l.slug === "downtown-flagship"
    );
    const day2 = addDaysToDateString(toISTDateString(new Date()), 2);

    const filteredRes = await request(app).get(
      `/api/schedules?programId=${strengthProgram.id}&locationId=${downtown.id}&sessionType=GROUP_CLASS&date=${day2}`
    );
    expect(filteredRes.statusCode).toBe(200);
    expect(filteredRes.body.schedules).toHaveLength(1);

    const fullSlot = filteredRes.body.schedules[0];
    expect(fullSlot.spotsRemaining).toBe(0);
    expect(fullSlot.isAvailable).toBe(false);
    expect(fullSlot.availabilityStatus).toBe("FULL");
    expect(fullSlot.timezone).toBe("Asia/Kolkata");
    expect(fullSlot.bookings).toBeUndefined();

    // Unmatched far-future date returns clean empty result
    const emptyRes = await request(app).get("/api/schedules?date=2099-01-01");
    expect(emptyRes.statusCode).toBe(200);
    expect(emptyRes.body).toEqual({ schedules: [], count: 0 });
  });

  test("GET /api/schedules rejects invalid query parameters with 400 VALIDATION_ERROR", async () => {
    const res = await request(app).get("/api/schedules?programId=not-a-uuid&date=2026-02-30");
    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("seedDatabase re-run is idempotent and preserves existing bookings without collisions", async () => {
    const prisma = getPrismaClient();
    const initialBookingsCount = await prisma.booking.count();

    const summary = await seedDatabase(prisma);
    expect(summary.schedulesCreated).toBe(0);
    expect(summary.sampleBookingsCreated).toBe(0);
    expect(summary.bookingsCount).toBe(initialBookingsCount);
  });
});
