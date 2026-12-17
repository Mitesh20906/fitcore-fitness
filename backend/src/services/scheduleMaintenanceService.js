const {
  toISTDateString,
  createISTDateTime,
  addDaysToDateString,
} = require("../utils/datetime");

// Daily schedule templates per studio/trainer (non-overlapping within each trainer)
const DAILY_SLOT_TEMPLATES = [
  // Downtown Flagship
  {
    programSlug: "barbell-strength-foundations",
    locationSlug: "downtown-flagship",
    trainerSlug: "aarav-mehta",
    sessionType: "GROUP_CLASS",
    startTime: "07:00",
    endTime: "08:00",
    capacity: 14,
  },
  {
    programSlug: "personal-performance-coaching",
    locationSlug: "downtown-flagship",
    trainerSlug: "aarav-mehta",
    sessionType: "ONE_ON_ONE",
    startTime: "10:00",
    endTime: "11:00",
    capacity: 1,
  },
  {
    programSlug: "hiit-metabolic-cardio",
    locationSlug: "downtown-flagship",
    trainerSlug: "rohan-kulkarni",
    sessionType: "GROUP_CLASS",
    startTime: "18:00",
    endTime: "18:45",
    capacity: 16,
  },
  {
    programSlug: "barbell-strength-foundations",
    locationSlug: "downtown-flagship",
    trainerSlug: "rohan-kulkarni",
    sessionType: "ONE_ON_ONE",
    startTime: "19:30",
    endTime: "20:30",
    capacity: 1,
  },
  // Westside Yoga
  {
    programSlug: "vinyasa-flow-yoga",
    locationSlug: "westside-yoga",
    trainerSlug: "ananya-iyer",
    sessionType: "GROUP_CLASS",
    startTime: "07:30",
    endTime: "08:30",
    capacity: 16,
  },
  {
    programSlug: "vinyasa-flow-yoga",
    locationSlug: "westside-yoga",
    trainerSlug: "ananya-iyer",
    sessionType: "ONE_ON_ONE",
    startTime: "11:00",
    endTime: "12:00",
    capacity: 1,
  },
  {
    programSlug: "vinyasa-flow-yoga",
    locationSlug: "westside-yoga",
    trainerSlug: "meera-nair",
    sessionType: "GROUP_CLASS",
    startTime: "18:30",
    endTime: "19:30",
    capacity: 14,
  },
  {
    programSlug: "personal-performance-coaching",
    locationSlug: "westside-yoga",
    trainerSlug: "meera-nair",
    sessionType: "ONE_ON_ONE",
    startTime: "16:30",
    endTime: "17:30",
    capacity: 1,
  },
  // Midtown Athletic
  {
    programSlug: "barbell-strength-foundations",
    locationSlug: "midtown-athletic",
    trainerSlug: "kabir-sharma",
    sessionType: "GROUP_CLASS",
    startTime: "06:30",
    endTime: "07:30",
    capacity: 12,
  },
  {
    programSlug: "personal-performance-coaching",
    locationSlug: "midtown-athletic",
    trainerSlug: "kabir-sharma",
    sessionType: "ONE_ON_ONE",
    startTime: "17:00",
    endTime: "18:00",
    capacity: 1,
  },
  {
    programSlug: "hiit-metabolic-cardio",
    locationSlug: "midtown-athletic",
    trainerSlug: "diya-menon",
    sessionType: "GROUP_CLASS",
    startTime: "08:00",
    endTime: "08:45",
    capacity: 16,
  },
  {
    programSlug: "personal-performance-coaching",
    locationSlug: "midtown-athletic",
    trainerSlug: "diya-menon",
    sessionType: "ONE_ON_ONE",
    startTime: "18:30",
    endTime: "19:30",
    capacity: 1,
  },
];

const SCHEDULE_MAINTENANCE_LOCK_ID = 74021902;
const HORIZON_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours
let lastHorizonCheckAtMs = 0;

/**
 * Generates any missing rolling session schedules for future IST days (+1..+daysCount)
 * without overwriting or mutating existing schedules or bookings.
 */
async function ensureRollingSchedules(prisma, options = {}) {
  const baseDateStr = options.baseDateStr || toISTDateString(new Date());
  const daysCount = options.daysCount || 14;
  const markDemoFullDayTwo = Boolean(options.markDemoFullDayTwo);

  const [programs, locations, trainers, existingSchedules] = await Promise.all([
    prisma.program.findMany({
      where: { isActive: true },
      select: { id: true, slug: true },
    }),
    prisma.location.findMany({
      where: { isActive: true },
      select: { id: true, slug: true },
    }),
    prisma.trainer.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, locationId: true },
    }),
    prisma.sessionSchedule.findMany({
      select: {
        id: true,
        trainerId: true,
        startsAt: true,
        capacity: true,
        bookedCount: true,
      },
    }),
  ]);

  const programMap = new Map(programs.map((p) => [p.slug, p]));
  const locationMap = new Map(locations.map((l) => [l.slug, l]));
  const trainerMap = new Map(trainers.map((t) => [t.slug, t]));

  const existingByKey = new Map(
    existingSchedules.map((s) => [`${s.trainerId}:${s.startsAt.toISOString()}`, s])
  );

  const schedulesToCreate = [];
  let fullGroupKey = null;
  let fullOneOnOneKey = null;

  for (let offset = 1; offset <= daysCount; offset += 1) {
    const dateStr = addDaysToDateString(baseDateStr, offset);
    const sessionDate = new Date(`${dateStr}T00:00:00.000Z`);

    for (const tpl of DAILY_SLOT_TEMPLATES) {
      const program = programMap.get(tpl.programSlug);
      const location = locationMap.get(tpl.locationSlug);
      const trainer = trainerMap.get(tpl.trainerSlug);

      if (!program || !location || !trainer) continue;
      if (trainer.locationId !== location.id) continue;

      const startsAt = createISTDateTime(dateStr, tpl.startTime);
      const endsAt = createISTDateTime(dateStr, tpl.endTime);
      const key = `${trainer.id}:${startsAt.toISOString()}`;

      const isTargetFullGroup =
        markDemoFullDayTwo &&
        offset === 2 &&
        tpl.locationSlug === "downtown-flagship" &&
        tpl.programSlug === "barbell-strength-foundations" &&
        tpl.sessionType === "GROUP_CLASS";

      const isTargetFullOneOnOne =
        markDemoFullDayTwo &&
        offset === 2 &&
        tpl.locationSlug === "midtown-athletic" &&
        tpl.programSlug === "personal-performance-coaching" &&
        tpl.sessionType === "ONE_ON_ONE";

      if (isTargetFullGroup) fullGroupKey = key;
      if (isTargetFullOneOnOne) fullOneOnOneKey = key;

      if (!existingByKey.has(key)) {
        schedulesToCreate.push({
          programId: program.id,
          locationId: location.id,
          trainerId: trainer.id,
          sessionType: tpl.sessionType,
          sessionDate,
          startTime: tpl.startTime,
          endTime: tpl.endTime,
          startsAt,
          endsAt,
          capacity: isTargetFullGroup ? 2 : tpl.capacity,
          bookedCount: 0,
          status: "AVAILABLE",
        });
      }
    }
  }

  let schedulesCreated = 0;
  if (schedulesToCreate.length > 0) {
    const inserted = await prisma.sessionSchedule.createMany({
      data: schedulesToCreate,
    });
    schedulesCreated = inserted.count;
  }

  return {
    schedulesCreated,
    totalSchedules: await prisma.sessionSchedule.count(),
    fullGroupKey,
    fullOneOnOneKey,
  };
}

/**
 * Throttled, advisory-locked self-healing check ensuring production always retains
 * at least a 14-day rolling schedule horizon without manual SSH/cron intervention.
 */
async function ensureScheduleHorizonIfNeeded(prisma, options = {}) {
  const minHorizonDays = options.minHorizonDays || 10;
  const daysCount = options.daysCount || 14;
  const nowMs = Date.now();

  if (!options.force && nowMs - lastHorizonCheckAtMs < HORIZON_CHECK_INTERVAL_MS) {
    return { checked: false, schedulesCreated: 0 };
  }

  lastHorizonCheckAtMs = nowMs;

  const baseDateStr = toISTDateString(new Date());
  const thresholdDateStr = addDaysToDateString(baseDateStr, minHorizonDays);
  const thresholdDate = new Date(`${thresholdDateStr}T00:00:00.000Z`);

  const futureCount = await prisma.sessionSchedule.count({
    where: {
      status: "AVAILABLE",
      sessionDate: { gte: thresholdDate },
    },
  });

  if (futureCount > 0) {
    return { checked: true, schedulesCreated: 0 };
  }

  const lockRows = await prisma.$queryRaw`
    SELECT pg_try_advisory_lock(${SCHEDULE_MAINTENANCE_LOCK_ID}) AS acquired
  `;
  const acquired = Boolean(lockRows?.[0]?.acquired);
  if (!acquired) {
    return { checked: true, skippedLock: true, schedulesCreated: 0 };
  }

  try {
    const result = await ensureRollingSchedules(prisma, {
      baseDateStr,
      daysCount,
      markDemoFullDayTwo: false,
    });
    return { checked: true, schedulesCreated: result.schedulesCreated };
  } finally {
    await prisma.$queryRaw`
      SELECT pg_advisory_unlock(${SCHEDULE_MAINTENANCE_LOCK_ID})
    `.catch(() => {});
  }
}

function resetHorizonCheckCache() {
  lastHorizonCheckAtMs = 0;
}

module.exports = {
  DAILY_SLOT_TEMPLATES,
  ensureRollingSchedules,
  ensureScheduleHorizonIfNeeded,
  resetHorizonCheckCache,
};
