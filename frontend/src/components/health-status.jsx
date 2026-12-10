"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Database, RefreshCw, Server, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5002/api";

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
    <Card className="w-full shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-3">
        <CardTitle className="font-heading text-lg font-semibold">
          Backend &amp; Database Connectivity
        </CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRecheck}
          disabled={loading}
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {loading ? "Checking..." : "Recheck"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {error ? (
          <div
            role="alert"
            className="rounded-md border border-destructive-border bg-destructive-surface p-3.5 text-sm text-destructive-foreground"
          >
            <p className="font-semibold">Backend Connection Error</p>
            <p className="mt-1">{error}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background p-3 text-sm">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">Backend API</span>
          </div>
          {loading ? (
            <span className="text-muted-foreground">Loading...</span>
          ) : apiResult?.ok ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-surface px-2.5 py-0.5 text-xs font-semibold text-success-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Connected ({apiResult.payload?.environment || "ok"})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive-border bg-destructive-surface px-2.5 py-0.5 text-xs font-semibold text-destructive-foreground">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Unavailable {apiResult ? `(HTTP ${apiResult.statusCode})` : ""}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background p-3 text-sm">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">PostgreSQL Database</span>
          </div>
          {loading ? (
            <span className="text-muted-foreground">Loading...</span>
          ) : dbResult?.ok ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-surface px-2.5 py-0.5 text-xs font-semibold text-success-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive-border bg-destructive-surface px-2.5 py-0.5 text-xs font-semibold text-destructive-foreground">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {dbResult?.payload?.message || "Disconnected"}
              {dbResult ? ` (HTTP ${dbResult.statusCode})` : ""}
            </span>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          API endpoint: <code className="font-mono">{API_BASE_URL}</code>
        </p>
      </CardContent>
    </Card>
  );
}
