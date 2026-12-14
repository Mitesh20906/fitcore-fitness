const CONFIRMATION_STORAGE_KEY = "fitcore-booking-confirmation";
let memoryFallback = null;

export function saveConfirmationAccess(bookingReference, confirmationToken) {
  if (!bookingReference || !confirmationToken) return;
  const record = { bookingReference, confirmationToken };
  memoryFallback = record;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CONFIRMATION_STORAGE_KEY,
      JSON.stringify(record)
    );
  } catch {
    // Keep memoryFallback if sessionStorage is restricted
  }
}

export function readConfirmationAccess() {
  if (typeof window === "undefined") return memoryFallback;
  try {
    const raw = window.sessionStorage.getItem(CONFIRMATION_STORAGE_KEY);
    if (!raw) return memoryFallback;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.bookingReference === "string" &&
      typeof parsed.confirmationToken === "string"
    ) {
      return parsed;
    }
    return memoryFallback;
  } catch {
    return memoryFallback;
  }
}

export function clearConfirmationAccess() {
  memoryFallback = null;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CONFIRMATION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
