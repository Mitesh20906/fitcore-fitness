export const BRAND = {
  name: "FitCore Fitness",
  tagline: "Train Strong. Live Better.",
  email: "hello@fitcorefitness.example",
  phone: "+91 80 4120 8800",
  hoursSummary: "Mon–Sat 05:30–22:00 IST · Sun 07:00–20:00 IST",
};

export const PROGRAM_CATEGORIES = [
  { value: "ALL", label: "All Programs" },
  { value: "STRENGTH", label: "Strength Training" },
  { value: "YOGA", label: "Yoga" },
  { value: "CARDIO", label: "Cardio" },
  { value: "PERSONAL_TRAINING", label: "Personal Training" },
];

export const CATEGORY_LABELS = {
  STRENGTH: "Strength Training",
  YOGA: "Yoga",
  CARDIO: "Cardio",
  PERSONAL_TRAINING: "Personal Training",
};

export const WHY_CHOOSE_FITCORE = [
  {
    title: "Strength & Mindful Recovery Together",
    description:
      "Balanced programming combining coached barbell strength, interval conditioning, and restorative yoga under one roof.",
  },
  {
    title: "Small-Group & 1-on-1 Coaching",
    description:
      "Capped class sizes and dedicated personal coaching sessions ensure attentive form guidance at every experience level.",
  },
  {
    title: "Three Accessible Bengaluru Studios",
    description:
      "Train at Downtown Flagship, Westside Yoga & Mobility, or Midtown Athletic Club with consistent standards and equipment.",
  },
  {
    title: "Simple Online Session Booking",
    description:
      "Check live class availability, choose your studio and schedule, and reserve your spot online with no checkout friction.",
  },
];

export const MEMBERSHIP_PLANS = [
  {
    slug: "basic",
    name: "Basic",
    subtitle: "Single-Studio Access",
    pricingNote: "Enquiry-based studio pricing",
    badge: "Starter Friendly",
    description:
      "Ideal for members training consistently at one home studio with access to open floor equipment and core group classes.",
    features: [
      "Full floor access at your chosen home studio",
      "Group strength, cardio, and yoga classes (subject to schedule availability)",
      "Introductory equipment orientation session",
      "Locker room and shower access",
    ],
    ctaLabel: "Book a Trial Session",
    highlighted: false,
  },
  {
    slug: "premium",
    name: "Premium",
    subtitle: "All-Studio Access",
    pricingNote: "Enquiry-based all-club pricing",
    badge: "Most Flexible",
    description:
      "Designed for members who want unlimited multi-studio flexibility across Downtown Flagship, Westside Yoga, and Midtown Athletic Club.",
    features: [
      "Access to all 3 FitCore Bengaluru studios",
      "Priority access across Strength, Yoga, and HIIT Cardio group classes",
      "Quarterly movement & mobility check-in",
      "Recovery lounge and herbal tea bar amenities",
    ],
    ctaLabel: "Book Now",
    highlighted: true,
  },
  {
    slug: "personal-training",
    name: "Personal Training",
    subtitle: "1-on-1 Coaching Pass",
    pricingNote: "Custom coaching quote on enquiry",
    badge: "1-on-1 Coaching",
    description:
      "Tailored for individuals seeking dedicated 1-on-1 assessment, custom training blocks, and direct coach scheduling.",
    features: [
      "1-on-1 movement screen and goal planning",
      "Dedicated coaching with your chosen FitCore trainer",
      "Custom strength, conditioning, or mobility progression",
      "Includes studio access on coached session days",
    ],
    ctaLabel: "Book Personal Coaching",
    highlighted: false,
  },
];

export const FAQS = [
  {
    question: "Do I need an account or online payment to book a session?",
    answer:
      "No. FitCore online booking does not require an account login or upfront online payment. You can select a program, studio, and open slot directly when online booking opens in Phase 5.",
  },
  {
    question: "How do Group Classes and 1-on-1 Personal Training differ?",
    answer:
      "Group classes follow pre-assigned studio coaches and capped group capacities, while 1-on-1 Personal Training sessions let you select an individual coach for dedicated 1-on-1 guidance.",
  },
  {
    question: "How do I enquire about membership pricing?",
    answer:
      "Visit any of our three Bengaluru studios in person or reach out via our studio email or phone on the Contact page for current membership options and trial availability.",
  },
  {
    question: "What should I bring to my first studio session?",
    answer:
      "Wear comfortable athletic clothing, bring indoor training shoes (yoga sessions are barefoot), a water bottle, and arrive 10 minutes early for studio orientation.",
  },
];

export function buildBookingHref(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, String(value));
  });
  const qs = search.toString();
  return qs ? `/booking?${qs}` : "/booking";
}
