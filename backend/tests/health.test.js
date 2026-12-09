const request = require("supertest");
const app = require("../src/app");
const { disconnectPrisma } = require("../src/config/prisma");

describe("Phase 1 Health Endpoints", () => {
  afterAll(async () => {
    await disconnectPrisma();
  });

  test("GET /api/health returns 200 and service status", async () => {
    const res = await request(app).get("/api/health");

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      status: "ok",
      service: "fitcore-backend",
    });
    expect(typeof res.body.timestamp).toBe("string");
  });

  test("GET /api/health/db verifies PostgreSQL connectivity", async () => {
    const res = await request(app).get("/api/health/db");

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      status: "ok",
      database: "connected",
    });
  });

  test("GET /api/unknown returns 404 JSON error", async () => {
    const res = await request(app).get("/api/unknown");

    expect(res.statusCode).toBe(404);
    expect(res.body).toMatchObject({
      error: {
        code: "NOT_FOUND",
      },
    });
  });
});
