const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5002/api";

export class ApiError extends Error {
  constructor(message, statusCode = 0, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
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

async function requestJson(path, options = {}) {
  const { signal, timeoutMs = 8000 } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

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
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        data?.error?.message ||
        "We could not load this information right now. Please try again.";
      const code = data?.error?.code || "REQUEST_FAILED";
      throw new ApiError(message, response.status, code);
    }

    return data;
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new ApiError(
        "The request timed out or was cancelled. Please try again.",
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
