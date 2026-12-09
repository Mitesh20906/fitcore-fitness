"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Database, RefreshCw, Server, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5002/api";

async function fetchStatus(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  return { ok: response.ok, statusCode: response.status, payload };
}

async function fetchAllStatuses() {
  const [apiRes, dbRes] = await Promise.all([
    fetchStatus("/health"),
    fetchStatus("/health/db"),
  ]);
  return { apiRes, dbRes };
}

export default function HealthStatus() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiResult, setApiResult] = useState(null);
  const [dbResult, setDbResult] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchAllStatuses()
      .then(({ apiRes, dbRes }) => {
        if (cancelled) return;
        setApiResult(apiRes);
        setDbResult(dbRes);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setApiResult(null);
        setDbResult(null);
        setError(
          err instanceof Error
            ? `Unable to reach backend at ${API_BASE_URL}: ${err.message}`
            : `Unable to reach backend at ${API_BASE_URL}.`
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRecheck = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { apiRes, dbRes } = await fetchAllStatuses();
      setApiResult(apiRes);
      setDbResult(dbRes);
    } catch (err) {
      setApiResult(null);
      setDbResult(null);
      setError(
        err instanceof Error
          ? `Unable to reach backend at ${API_BASE_URL}: ${err.message}`
          : `Unable to reach backend at ${API_BASE_URL}.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <section
      aria-label="System connectivity status"
      className="w-full max-w-xl rounded-lg border bg-card p-6 text-card-foreground shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Connectivity Check</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRecheck}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          {loading ? "Checking..." : "Recheck"}
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <p className="font-medium">Backend Connection Error</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : null}

      <div className="mt-3 space-y-3">
        <div className="flex items-center justify-between rounded-md border p-3 text-sm">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">Backend API</span>
          </div>
          {loading ? (
            <span className="text-muted-foreground">Loading...</span>
          ) : apiResult?.ok ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Connected ({apiResult.payload?.environment || "ok"})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-destructive">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Unavailable {apiResult ? `(HTTP ${apiResult.statusCode})` : ""}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between rounded-md border p-3 text-sm">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">PostgreSQL Database</span>
          </div>
          {loading ? (
            <span className="text-muted-foreground">Loading...</span>
          ) : dbResult?.ok ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-destructive">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              {dbResult?.payload?.message || "Disconnected"}
              {dbResult ? ` (HTTP ${dbResult.statusCode})` : ""}
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        API endpoint: <code>{API_BASE_URL}</code>
      </p>
    </section>
  );
}
