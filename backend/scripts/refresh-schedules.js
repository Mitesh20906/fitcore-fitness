const path = require("path");
const dotenv = require("dotenv");
const { getPrismaClient, disconnectPrisma } = require("../src/config/prisma");
const { ensureRollingSchedules } = require("../src/services/scheduleMaintenanceService");

const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

async function main() {
  const daysArg = Number(process.argv[2] || 14);
  const daysCount = Number.isInteger(daysArg) && daysArg > 0 && daysArg <= 30 ? daysArg : 14;
  const prisma = getPrismaClient();

  try {
    const result = await ensureRollingSchedules(prisma, {
      daysCount,
      markDemoFullDayTwo: false,
    });
    console.log(
      "Schedule refresh completed:",
      JSON.stringify({
        daysCount,
        schedulesCreated: result.schedulesCreated,
        totalSchedules: result.totalSchedules,
      })
    );
  } finally {
    await disconnectPrisma();
  }
}

main().catch((err) => {
  console.error("Schedule refresh failed:", err.message);
  process.exit(1);
});
