const express = require("express");
const {
  programsQuerySchema,
  trainersQuerySchema,
  schedulesQuerySchema,
} = require("../validators/apiSchemas");
const { validateQuery } = require("../middleware/validate");
const {
  listPrograms,
  listLocations,
  listTrainers,
  listSchedules,
} = require("../services/catalogService");

const router = express.Router();

router.get(
  "/programs",
  validateQuery(programsQuerySchema),
  async (req, res, next) => {
    try {
      const programs = await listPrograms(req.validatedQuery);
      res.status(200).json({ programs, count: programs.length });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/locations", async (req, res, next) => {
  try {
    const locations = await listLocations();
    res.status(200).json({ locations, count: locations.length });
  } catch (err) {
    next(err);
  }
});

router.get(
  "/trainers",
  validateQuery(trainersQuerySchema),
  async (req, res, next) => {
    try {
      const trainers = await listTrainers(req.validatedQuery);
      res.status(200).json({ trainers, count: trainers.length });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/schedules",
  validateQuery(schedulesQuerySchema),
  async (req, res, next) => {
    try {
      const schedules = await listSchedules(req.validatedQuery);
      res.status(200).json({ schedules, count: schedules.length });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
