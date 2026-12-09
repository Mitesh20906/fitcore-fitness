import HealthStatus from "@/components/health-status";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">FitCore Fitness</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Fitness Studio &amp; Online Booking System
        </p>
        <p className="mt-1 text-sm font-medium text-primary">
          Phase 1 — Workspace Setup
        </p>
      </div>

      <HealthStatus />
    </main>
  );
}
