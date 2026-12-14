const path = require("path");
const dotenv = require("dotenv");
const { PrismaClient } = require("@prisma/client");
const {
  toISTDateString,
  createISTDateTime,
  addDaysToDateString,
} = require("../src/utils/datetime");

const LOCATIONS = [
  {
    slug: "downtown-flagship",
    name: "FitCore Downtown Flagship",
    city: "Bengaluru",
    addressLine: "148 MG Road, Ashok Nagar",
    postalCode: "560001",
    phone: "+91 80 4120 8801",
    email: "downtown@fitcorefitness.example",
    openingHours: "Mon-Sat 05:30-22:00, Sun 07:00-20:00",
    amenities: [
      "Olympic Lifting Platforms",
      "Turf Conditioning Lane",
      "Locker Rooms & Showers",
      "Recovery Lounge",
    ],
    imageUrl: "/images/locations/downtown-flagship.jpg",
    isActive: true,
  },
  {
    slug: "westside-yoga",
    name: "FitCore Westside Yoga & Mobility",
    city: "Bengaluru",
    addressLine: "42 12th Main Road, Indiranagar",
    postalCode: "560038",
    phone: "+91 80 4120 8802",
    email: "westside@fitcorefitness.example",
    openingHours: "Daily 06:00-21:00",
    amenities: [
      "Heated Vinyasa Studio",
      "Restorative Prop Wall",
      "Herbal Tea Bar",
      "Private Changing Suites",
    ],
    imageUrl: "/images/locations/westside-yoga.jpg",
    isActive: true,
  },
  {
    slug: "midtown-athletic",
    name: "FitCore Midtown Athletic Club",
    city: "Bengaluru",
    addressLine: "75 80 Feet Road, Koramangala",
    postalCode: "560034",
    phone: "+91 80 4120 8803",
    email: "midtown@fitcorefitness.example",
    openingHours: "Mon-Sat 05:30-22:00, Sun 07:00-19:00",
    amenities: [
      "HIIT Row & Assault Bike Zone",
      "Strength Machines & Free Weights",
      "Personal Assessment Pod",
      "Showers & Towel Service",
    ],
    imageUrl: "/images/locations/midtown-athletic.jpg",
    isActive: true,
  },
];

const PROGRAMS = [
  {
    slug: "barbell-strength-foundations",
    name: "Barbell Strength Foundations",
    category: "STRENGTH",
    shortDescription:
      "Structured compound lifting focused on technique, progressive overload, and core stability.",
    description:
      "Build lasting strength through coached barbell squats, presses, hinges, and accessory work tailored to your experience level.",
    durationMinutes: 60,
    difficultyLevel: "All Levels",
    supportsGroup: true,
    supportsOneOnOne: true,
    imageUrl: "/images/programs/strength.jpg",
    isActive: true,
  },
  {
    slug: "vinyasa-flow-yoga",
    name: "Vinyasa Flow & Mobility Yoga",
    category: "YOGA",
    shortDescription:
      "Breath-led dynamic sequences to improve joint mobility, posture, and active recovery.",
    description:
      "A mindful flow linking breath and movement to restore range of motion, release muscular tension, and build balanced stability.",
    durationMinutes: 60,
    difficultyLevel: "Beginner to Intermediate",
    supportsGroup: true,
    supportsOneOnOne: true,
    imageUrl: "/images/programs/yoga.jpg",
    isActive: true,
  },
  {
    slug: "hiit-metabolic-cardio",
    name: "HIIT Metabolic Cardio",
    category: "CARDIO",
    shortDescription:
      "High-energy interval conditioning using rowers, ski ergs, sleds, and bodyweight circuits.",
    description:
      "Boost cardiovascular capacity and endurance with structured work-to-rest intervals scaled for safe, measurable progress.",
    durationMinutes: 45,
    difficultyLevel: "Intermediate",
    supportsGroup: true,
    supportsOneOnOne: false,
    imageUrl: "/images/programs/cardio.jpg",
    isActive: true,
  },
  {
    slug: "personal-performance-coaching",
    name: "1-on-1 Personal Coaching",
    category: "PERSONAL_TRAINING",
    shortDescription:
      "Dedicated coaching tailored to your movement assessment, strength targets, and weekly schedule.",
    description:
      "Work directly with a certified FitCore coach for individualized programming, real-time form feedback, and accountability.",
    durationMinutes: 60,
    difficultyLevel: "Customized",
    supportsGroup: false,
    supportsOneOnOne: true,
    imageUrl: "/images/programs/personal-training.jpg",
    isActive: true,
  },
];

const TRAINERS = [
  {
    slug: "aarav-mehta",
    locationSlug: "downtown-flagship",
    fullName: "Aarav Mehta",
    specialty: "Barbell Strength & Hypertrophy",
    bio: "Former collegiate powerlifter focused on safe barbell mechanics and sustainable strength progression.",
    certifications: "NSCA-CSCS, Precision Nutrition L1",
    experienceYears: 8,
    imageUrl: "/images/trainers/aarav-mehta.jpg",
    isActive: true,
  },
  {
    slug: "rohan-kulkarni",
    locationSlug: "downtown-flagship",
    fullName: "Rohan Kulkarni",
    specialty: "Metabolic Conditioning & Mobility",
    bio: "Conditioning specialist designing high-output cardio intervals without sacrificing joint longevity.",
    certifications: "ACE-CPT, FRCms",
    experienceYears: 6,
    imageUrl: "/images/trainers/rohan-kulkarni.jpg",
    isActive: true,
  },
  {
    slug: "ananya-iyer",
    locationSlug: "westside-yoga",
    fullName: "Ananya Iyer",
    specialty: "Vinyasa Flow & Breathwork",
    bio: "Guides grounded, alignment-first vinyasa classes accessible to lifters, runners, and beginners alike.",
    certifications: "E-RYT 500, Breathwork Coach",
    experienceYears: 9,
    imageUrl: "/images/trainers/ananya-iyer.jpg",
    isActive: true,
  },
  {
    slug: "meera-nair",
    locationSlug: "westside-yoga",
    fullName: "Meera Nair",
    specialty: "Restorative Yoga & Spine Mobility",
    bio: "Focuses on posture restoration, deep stretching, and nervous-system recovery after intense training.",
    certifications: "RYT 200, Yin & Mobility Specialist",
    experienceYears: 5,
    imageUrl: "/images/trainers/meera-nair.jpg",
    isActive: true,
  },
  {
    slug: "kabir-sharma",
    locationSlug: "midtown-athletic",
    fullName: "Kabir Sharma",
    specialty: "Personal Training & Athletic Strength",
    bio: "Coaches busy professionals through structured strength blocks and realistic weekly performance habits.",
    certifications: "ACSM-CPT, Kettlebell Level 2",
    experienceYears: 7,
    imageUrl: "/images/trainers/kabir-sharma.jpg",
    isActive: true,
  },
  {
    slug: "diya-menon",
    locationSlug: "midtown-athletic",
    fullName: "Diya Menon",
    specialty: "HIIT Conditioning & Endurance",
    bio: "Endurance athlete and coach bringing structured pacing and team energy to every studio conditioning block.",
    certifications: "NASM-CPT, CrossFit L1",
    experienceYears: 6,
    imageUrl: "/images/trainers/diya-menon.jpg",
    isActive: true,
  },
];

// Daily schedule templates per studio/trainer (all non-overlapping within each trainer)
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

async function ensureFullSampleSlot(prisma, schedule, sampleBookings) {
  const existingForSchedule = await prisma.booking.count({
    where: { scheduleId: schedule.id },
  });
  if (existingForSchedule > 0) {
    return 0;
  }

  const existingRefs = await prisma.booking.count({
    where: {
      OR: [
        { bookingReference: { in: sampleBookings.map((b) => b.bookingReference) } },
        { idempotencyKey: { in: sampleBookings.map((b) => b.idempotencyKey) } },
      ],
    },
  });
  if (existingRefs > 0) {
    return 0;
  }

  let created = 0;
  await prisma.$transaction(async (tx) => {
    for (const sample of sampleBookings) {
      await tx.booking.create({
        data: {
          bookingReference: sample.bookingReference,
          idempotencyKey: sample.idempotencyKey,
          scheduleId: schedule.id,
          customerName: sample.customerName,
          customerEmail: sample.customerEmail,
          customerPhone: sample.customerPhone,
          status: "CONFIRMED",
          emailStatus: "PENDING",
        },
      });
      created += 1;
    }

    await tx.sessionSchedule.update({
      where: { id: schedule.id },
      data: { bookedCount: created },
    });
  });

  return created;
}

async function seedDatabase(prisma, options = {}) {
  const baseDateStr = options.baseDateStr || toISTDateString(new Date());
  const daysCount = options.daysCount || 14;

  const locationMap = new Map();
  for (const loc of LOCATIONS) {
    const saved = await prisma.location.upsert({
      where: { slug: loc.slug },
      update: loc,
      create: loc,
    });
    locationMap.set(loc.slug, saved);
  }

  const programMap = new Map();
  for (const prog of PROGRAMS) {
    const saved = await prisma.program.upsert({
      where: { slug: prog.slug },
      update: prog,
      create: prog,
    });
    programMap.set(prog.slug, saved);
  }

  const trainerMap = new Map();
  for (const tr of TRAINERS) {
    const location = locationMap.get(tr.locationSlug);
    const trainerData = {
      slug: tr.slug,
      locationId: location.id,
      fullName: tr.fullName,
      specialty: tr.specialty,
      bio: tr.bio,
      certifications: tr.certifications,
      experienceYears: tr.experienceYears,
      imageUrl: tr.imageUrl,
      isActive: tr.isActive,
    };
    const saved = await prisma.trainer.upsert({
      where: { slug: tr.slug },
      update: trainerData,
      create: trainerData,
    });
    trainerMap.set(tr.slug, saved);
  }

  const existingSchedules = await prisma.sessionSchedule.findMany({
    select: {
      id: true,
      trainerId: true,
      startsAt: true,
      capacity: true,
      bookedCount: true,
    },
  });

  const existingByKey = new Map(
    existingSchedules.map((s) => [`${s.trainerId}:${s.startsAt.toISOString()}`, s])
  );

  const schedulesToCreate = [];
  let fullGroupKey = null;
  let fullOneOnOneKey = null;

  // Rolling 14 days starting tomorrow (+1..+14 in Asia/Kolkata) so all seeded slots are future
  for (let offset = 1; offset <= daysCount; offset += 1) {
    const dateStr = addDaysToDateString(baseDateStr, offset);
    const sessionDate = new Date(`${dateStr}T00:00:00.000Z`);

    for (const tpl of DAILY_SLOT_TEMPLATES) {
      const program = programMap.get(tpl.programSlug);
      const location = locationMap.get(tpl.locationSlug);
      const trainer = trainerMap.get(tpl.trainerSlug);
      const startsAt = createISTDateTime(dateStr, tpl.startTime);
      const endsAt = createISTDateTime(dateStr, tpl.endTime);
      const key = `${trainer.id}:${startsAt.toISOString()}`;

      // Make Day +2 morning group slot small-capacity (2) so we can seed a realistic full group class
      const isTargetFullGroup =
        offset === 2 &&
        tpl.locationSlug === "downtown-flagship" &&
        tpl.programSlug === "barbell-strength-foundations" &&
        tpl.sessionType === "GROUP_CLASS";

      const isTargetFullOneOnOne =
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

  const allSchedules = await prisma.sessionSchedule.findMany({
    select: {
      id: true,
      trainerId: true,
      startsAt: true,
      capacity: true,
      bookedCount: true,
    },
  });
  const scheduleByKey = new Map(
    allSchedules.map((s) => [`${s.trainerId}:${s.startsAt.toISOString()}`, s])
  );
  let fullGroupSchedule = fullGroupKey ? scheduleByKey.get(fullGroupKey) : null;
  const fullOneOnOneSchedule = fullOneOnOneKey
    ? scheduleByKey.get(fullOneOnOneKey)
    : null;

  const now = new Date();
  const futureFullSchedules = await prisma.sessionSchedule.findMany({
    where: {
      status: "AVAILABLE",
      startsAt: { gt: now },
      bookedCount: { gt: 0 },
    },
    select: {
      id: true,
      sessionType: true,
      capacity: true,
      bookedCount: true,
    },
  });

  const hasFutureFullGroup = futureFullSchedules.some(
    (s) => s.sessionType === "GROUP_CLASS" && s.bookedCount >= s.capacity
  );
  const hasFutureFullOneOnOne = futureFullSchedules.some(
    (s) => s.sessionType === "ONE_ON_ONE" && s.bookedCount >= s.capacity
  );

  const day2Compact = addDaysToDateString(baseDateStr, 2).replace(/-/g, "");
  let sampleBookingsCreated = 0;

  if (!hasFutureFullGroup && fullGroupSchedule) {
    if (fullGroupSchedule.capacity > 2 && fullGroupSchedule.bookedCount === 0) {
      fullGroupSchedule = await prisma.sessionSchedule.update({
        where: { id: fullGroupSchedule.id },
        data: { capacity: 2 },
      });
    }
    if (fullGroupSchedule.capacity === 2) {
      sampleBookingsCreated += await ensureFullSampleSlot(prisma, fullGroupSchedule, [
        {
          bookingReference: `FC-SEED-${day2Compact}-G1`,
          idempotencyKey: `00000000-0000-4000-8000-${day2Compact}0101`,
          customerName: "Sample Member One",
          customerEmail: "seed.member1@fitcore.example",
          customerPhone: "+91 9800000001",
        },
        {
          bookingReference: `FC-SEED-${day2Compact}-G2`,
          idempotencyKey: `00000000-0000-4000-8000-${day2Compact}0102`,
          customerName: "Sample Member Two",
          customerEmail: "seed.member2@fitcore.example",
          customerPhone: "+91 9800000002",
        },
      ]);
    }
  }

  if (!hasFutureFullOneOnOne && fullOneOnOneSchedule && fullOneOnOneSchedule.capacity === 1) {
    sampleBookingsCreated += await ensureFullSampleSlot(prisma, fullOneOnOneSchedule, [
      {
        bookingReference: `FC-SEED-${day2Compact}-O1`,
        idempotencyKey: `00000000-0000-4000-8000-${day2Compact}0201`,
        customerName: "Sample Member Three",
        customerEmail: "seed.member3@fitcore.example",
        customerPhone: "+91 9800000003",
      },
    ]);
  }

  return {
    locationsCount: await prisma.location.count(),
    programsCount: await prisma.program.count(),
    trainersCount: await prisma.trainer.count(),
    schedulesCount: await prisma.sessionSchedule.count(),
    schedulesCreated,
    bookingsCount: await prisma.booking.count(),
    sampleBookingsCreated,
  };
}

if (require.main === module) {
  const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
  dotenv.config({ path: path.resolve(process.cwd(), envFile) });

  const prisma = new PrismaClient();
  seedDatabase(prisma)
    .then((summary) => {
      console.log("Seed completed:", JSON.stringify(summary));
    })
    .catch((err) => {
      console.error("Seed failed:", err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = {
  seedDatabase,
  LOCATIONS,
  PROGRAMS,
  TRAINERS,
  DAILY_SLOT_TEMPLATES,
};
