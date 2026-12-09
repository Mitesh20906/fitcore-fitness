const { getPrismaClient } = require("../../src/config/prisma");
const { seedDatabase } = require("../../prisma/seed");

async function assertTestDatabase() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error(`Refusing test mutation outside NODE_ENV=test (got ${process.env.NODE_ENV})`);
  }

  const prisma = getPrismaClient();
  const rows = await prisma.$queryRawUnsafe(
    "SELECT current_database() AS db_name"
  );
  const dbName = rows[0]?.db_name;
  if (dbName !== "fitcore_test") {
    throw new Error(
      `SAFETY ABORT: Expected connected database 'fitcore_test', got '${dbName}'`
    );
  }
  return prisma;
}

async function resetAndSeedTestDatabase() {
  const prisma = await assertTestDatabase();

  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "bookings", "session_schedules", "trainers", "programs", "locations" RESTART IDENTITY CASCADE'
  );

  return seedDatabase(prisma);
}

module.exports = {
  assertTestDatabase,
  resetAndSeedTestDatabase,
};
