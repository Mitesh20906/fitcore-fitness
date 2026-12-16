const express = require("express");
const env = require("../config/env");
const { checkDatabaseConnection } = require("../config/prisma");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "fitcore-backend",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

router.get("/db", async (req, res) => {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Database health check failed:", err?.code || "DB_CONNECTION_ERROR");
    res.status(503).json({
      status: "error",
      database: "disconnected",
      message: "Database connectivity check failed.",
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
