const NAME_REGEX = /^[\p{L}\p{M} .'-]+$/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[+\d\s().-]+$/;

export function normalizeCustomerDetails(values = {}) {
  return {
    customerName: String(values.customerName || "").trim(),
    customerEmail: String(values.customerEmail || "").trim().toLowerCase(),
    customerPhone: String(values.customerPhone || "").trim().replace(/\s+/g, " "),
  };
}

export function validateCustomerField(field, rawValue) {
  const value = String(rawValue || "").trim();

  if (field === "customerName") {
    if (!value) return "Full name is required.";
    if (value.length < 2) return "Full name must be at least 2 characters.";
    if (value.length > 100) return "Full name must be 100 characters or fewer.";
    if (!NAME_REGEX.test(value)) {
      return "Full name may only contain letters, spaces, periods, hyphens, and apostrophes.";
    }
    return "";
  }

  if (field === "customerEmail") {
    const normalized = value.toLowerCase();
    if (!normalized) return "Email address is required.";
    if (normalized.length > 160) {
      return "Email address must be 160 characters or fewer.";
    }
    if (!EMAIL_REGEX.test(normalized)) {
      return "Enter a valid email address.";
    }
    return "";
  }

  if (field === "customerPhone") {
    if (!value) return "Phone number is required.";
    if (!PHONE_CHARS_REGEX.test(value)) {
      return "Phone number may only contain digits, spaces, +, parentheses, dots, or hyphens.";
    }
    const digitCount = (value.match(/\d/g) || []).length;
    if (digitCount < 10 || digitCount > 15) {
      return "Phone number must contain between 10 and 15 digits.";
    }
    return "";
  }

  return "";
}

export function validateCustomerDetails(values = {}) {
  const errors = {
    customerName: validateCustomerField("customerName", values.customerName),
    customerEmail: validateCustomerField("customerEmail", values.customerEmail),
    customerPhone: validateCustomerField("customerPhone", values.customerPhone),
  };

  const isValid =
    !errors.customerName && !errors.customerEmail && !errors.customerPhone;

  return { isValid, errors };
}

export function buildBookingFingerprint(scheduleId, customerValues) {
  const normalized = normalizeCustomerDetails(customerValues);
  return JSON.stringify({
    scheduleId: scheduleId || "",
    customerName: normalized.customerName,
    customerEmail: normalized.customerEmail,
    customerPhone: normalized.customerPhone,
  });
}

export function createUuidV4() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function formatISTDateLabel(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || "";
  const date = new Date(`${dateStr}T12:00:00+05:30`);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getISTDateWindow(days = 14) {
  const istFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayStr = istFormatter.format(new Date());
  const [y, m, d] = todayStr.split("-").map(Number);

  const list = [];
  for (let offset = 1; offset <= days; offset += 1) {
    const utc = new Date(Date.UTC(y, m - 1, d + offset));
    list.push(utc.toISOString().slice(0, 10));
  }
  return list;
}
