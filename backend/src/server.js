const app = require("./app");
const env = require("./config/env");
const { disconnectPrisma } = require("./config/prisma");

const server = app.listen(env.PORT, () => {
  console.log(`FitCore backend listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down FitCore backend...`);
  await disconnectPrisma();
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
