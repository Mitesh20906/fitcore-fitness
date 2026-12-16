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
    subtitle: "Single-Studio",
    pricingNote: "Pricing available on studio enquiry",
    badge: "Starter",
    description:
      "Open-floor access and core group classes at your preferred home studio.",
    features: [
      "Full floor access at one Bengaluru studio",
      "Group strength, cardio, and yoga classes",
      "Introductory equipment orientation",
    ],
    ctaLabel: "Book Trial Session",
    highlighted: false,
  },
  {
    slug: "premium",
    name: "Premium",
    subtitle: "All-Club Access",
    pricingNote: "Pricing available on studio enquiry",
    badge: "Most Flexible",
    description:
      "Unlimited training across all three Bengaluru FitCore studios plus recovery lounge perks.",
    features: [
      "Access to all 3 Bengaluru studios",
      "Unlimited Strength, Yoga, and Cardio classes",
      "Quarterly mobility check-in & recovery lounge",
    ],
    ctaLabel: "Book Now",
    highlighted: true,
  },
  {
    slug: "personal-training",
    name: "Personal Training",
    subtitle: "1-on-1 Coaching",
    pricingNote: "Custom coaching quote on enquiry",
    badge: "1-on-1",
    description:
      "Dedicated coaching blocks tailored to your strength, conditioning, and mobility goals.",
    features: [
      "1-on-1 assessment and custom plan",
      "Dedicated coaching with your chosen trainer",
      "Studio floor access on coached session days",
    ],
    ctaLabel: "Book 1-on-1 Session",
    highlighted: false,
  },
];

export const FAQS = [
  {
    question: "Do I need an account or online payment to book a session?",
    answer:
      "No. FitCore online booking does not require an account login or upfront online payment. Select a program, studio, and open slot directly online.",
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
