const STUDIO_TIMEZONE = "Asia/Kolkata";

const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: STUDIO_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const istTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: STUDIO_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function toISTDateString(date) {
  return istDateFormatter.format(date);
}

function toISTTimeString(date) {
  return istTimeFormatter.format(date);
}

function createISTDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+05:30`);
}

function addDaysToDateString(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

function isValidCalendarDateString(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

module.exports = {
  STUDIO_TIMEZONE,
  toISTDateString,
  toISTTimeString,
  createISTDateTime,
  addDaysToDateString,
  isValidCalendarDateString,
};
