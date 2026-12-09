const { PrismaClient } = require("@prisma/client");

let prismaInstance;

function getPrismaClient() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }
  return prismaInstance;
}

async function checkDatabaseConnection() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  const prisma = getPrismaClient();
  await prisma.$queryRaw`SELECT 1`;
}

async function disconnectPrisma() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = undefined;
  }
}

module.exports = {
  getPrismaClient,
  checkDatabaseConnection,
  disconnectPrisma,
};
