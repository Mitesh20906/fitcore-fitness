const { getPrismaClient } = require("../config/prisma");
const env = require("../config/env");
const {
  STUDIO_TIMEZONE,
  toISTDateString,
  toISTTimeString,
} = require("../utils/datetime");
const { ensureScheduleHorizonIfNeeded } = require("./scheduleMaintenanceService");

async function listPrograms(filters = {}) {
  const prisma = getPrismaClient();
  const where = {
    isActive: true,
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.sessionType === "GROUP_CLASS" ? { supportsGroup: true } : {}),
    ...(filters.sessionType === "ONE_ON_ONE"
      ? { supportsOneOnOne: true }
      : {}),
  };

  return prisma.program.findMany({
    where,
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      shortDescription: true,
      description: true,
      durationMinutes: true,
      difficultyLevel: true,
      supportsGroup: true,
      supportsOneOnOne: true,
      imageUrl: true,
    },
  });
}

async function listLocations() {
  const prisma = getPrismaClient();
  const locations = await prisma.location.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      city: true,
      addressLine: true,
      postalCode: true,
      phone: true,
      email: true,
      openingHours: true,
      amenities: true,
      imageUrl: true,
      _count: {
        select: {
          trainers: {
            where: { isActive: true },
          },
        },
      },
    },
  });

  return locations.map(({ _count, ...location }) => ({
    ...location,
    activeTrainersCount: _count.trainers,
  }));
}

async function listTrainers(filters = {}) {
  const prisma = getPrismaClient();
  const where = {
    isActive: true,
    ...(filters.locationId ? { locationId: filters.locationId } : {}),
    ...(filters.programId
      ? {
          schedules: {
            some: {
              programId: filters.programId,
              status: "AVAILABLE",
              startsAt: { gt: new Date() },
            },
          },
        }
      : {}),
  };

  return prisma.trainer.findMany({
    where,
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      slug: true,
      fullName: true,
      specialty: true,
      bio: true,
      certifications: true,
      experienceYears: true,
      imageUrl: true,
      location: {
        select: {
          id: true,
          slug: true,
          name: true,
          city: true,
        },
      },
    },
  });
}

async function listSchedules(filters = {}) {
  const prisma = getPrismaClient();
  if (env.AUTO_MAINTAIN_SCHEDULES) {
    await ensureScheduleHorizonIfNeeded(prisma).catch((err) => {
      console.warn("Rolling schedule check skipped:", err?.code || "MAINTENANCE_SKIP");
    });
  }
  const now = new Date();

  const where = {
    status: "AVAILABLE",
    startsAt: { gt: now },
    program: { isActive: true },
    location: { isActive: true },
    trainer: { isActive: true },
    ...(filters.programId ? { programId: filters.programId } : {}),
    ...(filters.locationId ? { locationId: filters.locationId } : {}),
    ...(filters.trainerId ? { trainerId: filters.trainerId } : {}),
    ...(filters.sessionType ? { sessionType: filters.sessionType } : {}),
    ...(filters.date
      ? { sessionDate: new Date(`${filters.date}T00:00:00.000Z`) }
      : {}),
  };

  const schedules = await prisma.sessionSchedule.findMany({
    where,
    orderBy: [{ startsAt: "asc" }],
    select: {
      id: true,
      sessionType: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      bookedCount: true,
      status: true,
      program: {
        select: {
          id: true,
          slug: true,
          name: true,
          category: true,
          durationMinutes: true,
        },
      },
      location: {
        select: {
          id: true,
          slug: true,
          name: true,
          city: true,
        },
      },
      trainer: {
        select: {
          id: true,
          slug: true,
          fullName: true,
          specialty: true,
        },
      },
    },
  });

  return schedules.map((slot) => {
    const spotsRemaining = Math.max(0, slot.capacity - slot.bookedCount);
    const isAvailable = slot.status === "AVAILABLE" && spotsRemaining > 0;

    return {
      id: slot.id,
      sessionType: slot.sessionType,
      sessionDate: toISTDateString(slot.startsAt),
      startTime: toISTTimeString(slot.startsAt),
      endTime: toISTTimeString(slot.endsAt),
      startsAt: slot.startsAt.toISOString(),
      endsAt: slot.endsAt.toISOString(),
      timezone: STUDIO_TIMEZONE,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      spotsRemaining,
      isAvailable,
      availabilityStatus: isAvailable ? "AVAILABLE" : "FULL",
      program: slot.program,
      location: slot.location,
      trainer: slot.trainer,
    };
  });
}

module.exports = {
  listPrograms,
  listLocations,
  listTrainers,
  listSchedules,
};
