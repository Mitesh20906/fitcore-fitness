const CONFIGURED_API_URL = (process.env.NEXT_PUBLIC_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

export function resolveApiBaseUrl() {
  let baseUrl = CONFIGURED_API_URL;

  if (!baseUrl) {
    if (process.env.NODE_ENV === "production") {
      return "";
    }
    baseUrl = "http://localhost:5002/api";
  }

  // In non-production LAN testing (e.g. physical mobile via http://192.168.x.x:3002),
  // translate localhost API references to the host machine IP cleanly.
  if (
    process.env.NODE_ENV !== "production" &&
    typeof window !== "undefined" &&
    window.location?.hostname
  ) {
    try {
      const parsed = new URL(baseUrl);
      const browserHost = window.location.hostname;
      if (
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
        browserHost !== "localhost" &&
        browserHost !== "127.0.0.1"
      ) {
        parsed.hostname = browserHost;
        return parsed.toString().replace(/\/+$/, "");
      }
    } catch {
      return baseUrl;
    }
  }

  return baseUrl;
}

export class ApiError extends Error {
  constructor(message, statusCode = 0, code = "API_ERROR", details = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = Array.isArray(details) ? details : [];
  }
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "ALL") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

const DEFAULT_GET_TIMEOUT_MS = 60000;
const BOOKING_SUBMIT_TIMEOUT_MS = 65000;
const RETRYABLE_STATUS_CODES = new Set([502, 503, 504]);

function delayWithSignal(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError("The request was cancelled.", 0, "REQUEST_ABORTED"));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new ApiError("The request was cancelled.", 0, "REQUEST_ABORTED"));
    };

    const timer = setTimeout(() => {
      if (signal) {
        signal.removeEventListener("abort", onAbort);
      }
      resolve();
    }, ms);

    if (signal) {
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });
}

async function executeJsonRequest(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    signal,
    timeoutMs = DEFAULT_GET_TIMEOUT_MS,
  } = options;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      controller.abort();
    } else {
      signal.addEventListener("abort", forwardAbort, { once: true });
    }
  }

  try {
    const requestHeaders = {
      Accept: "application/json",
      ...headers,
    };

    const fetchOptions = {
      method,
      cache: "no-store",
      signal: controller.signal,
      headers: requestHeaders,
    };

    if (body !== undefined) {
      requestHeaders["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(body);
    }

    const apiBaseUrl = resolveApiBaseUrl();
    if (!apiBaseUrl) {
      throw new ApiError(
        "The FitCore API endpoint is not configured for this environment.",
        503,
        "CONFIGURATION_ERROR"
      );
    }

    const response = await fetch(`${apiBaseUrl}${path}`, fetchOptions);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        data?.error?.message ||
        "We could not complete your request right now. Please try again.";
      const code = data?.error?.code || "REQUEST_FAILED";
      const details = data?.error?.details || [];
      throw new ApiError(message, response.status, code, details);
    }

    return data;
  } catch (err) {
    if (err?.name === "AbortError") {
      if (timedOut && !signal?.aborted) {
        throw new ApiError(
          "The studio server took longer than expected to wake up. Please try again in a moment.",
          408,
          "REQUEST_TIMEOUT"
        );
      }
      throw new ApiError(
        "The request was cancelled. Please try again.",
        0,
        "REQUEST_ABORTED"
      );
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      "Unable to reach the studio service right now. Please check your connection and try again.",
      0,
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}

async function requestJson(path, options = {}) {
  const method = options.method || "GET";
  // Only retry idempotent GET requests on transient wake-up / gateway failures; never auto-retry POST bookings
  const maxRetries = options.retries ?? (method === "GET" ? 1 : 0);

  let attempt = 0;
  while (true) {
    try {
      return await executeJsonRequest(path, options);
    } catch (err) {
      const isRetryable =
        err instanceof ApiError &&
        (err.code === "NETWORK_ERROR" || RETRYABLE_STATUS_CODES.has(err.statusCode));

      if (!isRetryable || attempt >= maxRetries || options.signal?.aborted) {
        throw err;
      }

      attempt += 1;
      await delayWithSignal(1500, options.signal);
    }
  }
}

export async function fetchPrograms(filters = {}, options = {}) {
  const qs = buildQuery({
    category: filters.category,
    sessionType: filters.sessionType,
  });
  const data = await requestJson(`/programs${qs}`, options);
  return Array.isArray(data?.programs) ? data.programs : [];
}

export async function fetchLocations(options = {}) {
  const data = await requestJson("/locations", options);
  return Array.isArray(data?.locations) ? data.locations : [];
}

export async function fetchTrainers(filters = {}, options = {}) {
  const qs = buildQuery({
    locationId: filters.locationId,
    programId: filters.programId,
  });
  const data = await requestJson(`/trainers${qs}`, options);
  return Array.isArray(data?.trainers) ? data.trainers : [];
}

export async function fetchSchedules(filters = {}, options = {}) {
  const qs = buildQuery({
    programId: filters.programId,
    locationId: filters.locationId,
    trainerId: filters.trainerId,
    sessionType: filters.sessionType,
    date: filters.date,
  });
  const data = await requestJson(`/schedules${qs}`, options);
  return Array.isArray(data?.schedules) ? data.schedules : [];
}

export async function createBooking(payload, options = {}) {
  return requestJson("/bookings", {
    method: "POST",
    body: payload,
    signal: options.signal,
    timeoutMs: options.timeoutMs ?? BOOKING_SUBMIT_TIMEOUT_MS,
    retries: 0,
  });
}

export async function fetchBookingConfirmation(
  reference,
  confirmationToken,
  options = {}
) {
  return requestJson(`/bookings/${encodeURIComponent(reference)}`, {
    method: "GET",
    headers: {
      "X-Confirmation-Token": confirmationToken,
    },
    signal: options.signal,
  });
}
