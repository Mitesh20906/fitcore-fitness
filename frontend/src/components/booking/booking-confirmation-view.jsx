"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  Clock,
  Dumbbell,
  Home,
  Mail,
  MapPin,
  ShieldAlert,
  User,
} from "lucide-react";
import { ApiError, fetchBookingConfirmation } from "@/lib/api";
import {
  clearConfirmationAccess,
  readConfirmationAccess,
} from "@/lib/booking-storage";
import { formatISTDateLabel } from "@/lib/booking-validation";
import ErrorState from "@/components/shared/error-state";
import LoadingState from "@/components/shared/loading-state";
import SuccessState from "@/components/shared/success-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function getEmailStatusDisplay(emailStatus, maskedEmail, bookingReference) {
  const emailLabel = maskedEmail || "your email address";
  switch (emailStatus) {
    case "SENT":
      return {
        badgeVariant: "success",
        label: "Sent",
        noticeTitle: "Confirmation Email Sent",
        noticeDescription: `Confirmation email has been sent to ${emailLabel}.`,
      };
    case "FAILED":
      return {
        badgeVariant: "warning",
        label: "Delivery Failed",
        noticeTitle: "Booking Confirmed — Email Delivery Failed",
        noticeDescription: `Your booking is confirmed, but the confirmation email could not be sent right now. Please save your booking reference (${bookingReference}) above.`,
      };
    case "PENDING":
    default:
      return {
        badgeVariant: "warning",
        label: "Pending",
        noticeTitle: "Confirmation Email Processing",
        noticeDescription: `Confirmation email is being processed for ${emailLabel}. Please save your booking reference above.`,
      };
  }
}

const MAX_PENDING_STATUS_REFRESHES = 2;
const PENDING_REFRESH_DELAY_MS = 3000;

export default function BookingConfirmationView() {
  const router = useRouter();
  const [state, setState] = useState({
    status: "loading", // loading | missing | token_error | error | ready
    errorCode: "",
    errorMessage: "",
    booking: null,
  });
  const [reloadCount, setReloadCount] = useState(0);
  const [statusPollCount, setStatusPollCount] = useState(0);

  const retryLoad = useCallback(() => {
    setState((prev) => ({
      ...prev,
      status: "loading",
      errorCode: "",
      errorMessage: "",
    }));
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        const access = readConfirmationAccess();
        if (!access?.bookingReference || !access?.confirmationToken) {
          return { missing: true };
        }
        return fetchBookingConfirmation(
          access.bookingReference,
          access.confirmationToken,
          { signal: controller.signal },
        );
      })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result?.missing) {
          setState({
            status: "missing",
            errorCode: "NO_ACTIVE_CONFIRMATION",
            errorMessage: "",
            booking: null,
          });
          return;
        }
        if (!result?.booking) {
          setState({
            status: "error",
            errorCode: "INVALID_RESPONSE",
            errorMessage: "Unable to load your confirmation details.",
            booking: null,
          });
          return;
        }
        setState({
          status: "ready",
          errorCode: "",
          errorMessage: "",
          booking: result.booking,
        });
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === "REQUEST_ABORTED") {
          return;
        }
        const tokenFailureCodes = new Set([
          "MISSING_CONFIRMATION_TOKEN",
          "INVALID_CONFIRMATION_TOKEN",
          "EXPIRED_CONFIRMATION_TOKEN",
          "FORBIDDEN_CONFIRMATION_TOKEN",
          "BOOKING_NOT_FOUND",
        ]);
        if (err instanceof ApiError && tokenFailureCodes.has(err.code)) {
          setState({
            status: "token_error",
            errorCode: err.code,
            errorMessage:
              err.code === "EXPIRED_CONFIRMATION_TOKEN"
                ? "Your private confirmation access token has expired. For your privacy, booking lookups require a valid recent session."
                : "This private booking confirmation could not be verified or is no longer available in this session.",
            booking: null,
          });
          return;
        }

        setState({
          status: "error",
          errorCode: err?.code || "FETCH_ERROR",
          errorMessage:
            err?.message ||
            "Unable to load your booking confirmation right now. Please try again.",
          booking: null,
        });
      });

    return () => controller.abort();
  }, [reloadCount]);

  // Bounded refresh when booking loads in PENDING emailStatus (max 2 quiet re-checks)
  useEffect(() => {
    if (
      state.status !== "ready" ||
      state.booking?.emailStatus !== "PENDING" ||
      statusPollCount >= MAX_PENDING_STATUS_REFRESHES
    ) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const access = readConfirmationAccess();
      if (!access?.bookingReference || !access?.confirmationToken) {
        return;
      }

      fetchBookingConfirmation(
        access.bookingReference,
        access.confirmationToken,
        { signal: controller.signal },
      )
        .then((result) => {
          if (controller.signal.aborted || !result?.booking) return;
          setState((prev) => ({
            ...prev,
            booking: result.booking,
          }));
          setStatusPollCount((c) => c + 1);
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setStatusPollCount((c) => c + 1);
          }
        });
    }, PENDING_REFRESH_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [state.status, state.booking?.emailStatus, statusPollCount]);

  function handleBookAnother() {
    clearConfirmationAccess();
    router.push("/booking");
  }

  if (state.status === "loading") {
    return (
      <div className="mx-auto max-w-2xl">
        <LoadingState cards={2} label="Verifying booking confirmation" />
      </div>
    );
  }

  if (state.status === "missing") {
    return (
      <Card className="mx-auto max-w-2xl border-border bg-card shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2.5 text-warning">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <CardTitle className="font-heading text-xl font-bold text-foreground">
              No Active Booking Confirmation Found
            </CardTitle>
          </div>
          <CardDescription>
            Private booking confirmations are scoped to the active browser session and protected with an expiring verification token.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            If you opened this page directly or cleared your browser session, please start a new reservation below.
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-3 border-t border-border pt-5">
          <Button asChild>
            <Link href="/booking">
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Book a Session
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              Return to Home
            </Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (state.status === "token_error") {
    return (
      <Card className="mx-auto max-w-2xl border-border bg-card shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2.5 text-destructive">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <CardTitle className="font-heading text-xl font-bold text-foreground">
              Confirmation Access Unavailable
            </CardTitle>
          </div>
          <CardDescription>{state.errorMessage}</CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-wrap gap-3 border-t border-border pt-5">
          <Button type="button" onClick={handleBookAnother}>
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Book Another Session
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              Return to Home
            </Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (state.status === "error") {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <ErrorState
          title="Could not retrieve confirmation details"
          message={state.errorMessage}
          onRetry={retryLoad}
        />
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const booking = state.booking;
  const emailInfo = getEmailStatusDisplay(
    booking.emailStatus,
    booking.maskedEmail,
    booking.bookingReference,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SuccessState
        title="Booking Confirmed"
        message={`Your reservation ${booking.bookingReference} has been saved and confirmed.`}
        action={
          <Badge variant="success" className="px-3 py-1 text-xs">
            {booking.status}
          </Badge>
        }
      />

      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardDescription>Booking Reference</CardDescription>
              <CardTitle className="mt-1 font-heading text-2xl font-bold tracking-wider text-primary sm:text-3xl">
                {booking.bookingReference}
              </CardTitle>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {booking.sessionType === "GROUP_CLASS"
                  ? "Group Class"
                  : "One-on-One"}
              </Badge>
              <Badge variant={emailInfo.badgeVariant}>
                Email: {emailInfo.label}
              </Badge>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Please quote this booking reference when checking in at the studio desk.
          </p>
        </CardHeader>

        <Separator />

        <CardContent className="space-y-6 pt-6">
          <dl className="grid gap-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Dumbbell
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Fitness Program
                </dt>
                <dd className="font-heading text-base font-semibold text-foreground">
                  {booking.program?.name}
                </dd>
                <p className="text-xs text-muted-foreground">
                  {booking.program?.durationMinutes} minutes
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Studio Location
                </dt>
                <dd className="font-heading text-base font-semibold text-foreground">
                  {booking.location?.name}
                </dd>
                <p className="text-xs text-muted-foreground">
                  {booking.location?.addressLine}, {booking.location?.city}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Session Date (IST)
                </dt>
                <dd className="font-medium text-foreground">
                  {formatISTDateLabel(booking.sessionDate)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Time Slot ({booking.timezone})
                </dt>
                <dd className="font-medium text-foreground">
                  {booking.startTime} – {booking.endTime} IST
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Assigned Trainer
                </dt>
                <dd className="font-medium text-foreground">
                  {booking.trainer?.fullName}
                </dd>
                <p className="text-xs text-muted-foreground">
                  {booking.trainer?.specialty}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Guest Contact
                </dt>
                <dd className="font-medium text-foreground">
                  {booking.customerName}
                </dd>
                <p className="text-xs text-muted-foreground">
                  {booking.maskedEmail}
                </p>
              </div>
            </div>
          </dl>

          <Alert
            variant={booking.emailStatus === "SENT" ? "success" : "warning"}
            role="status"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>{emailInfo.noticeTitle}</AlertTitle>
            <AlertDescription>{emailInfo.noticeDescription}</AlertDescription>
          </Alert>
        </CardContent>

        <CardFooter className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              Return to Home
            </Link>
          </Button>
          <Button
            type="button"
            onClick={handleBookAnother}
            className="w-full sm:w-auto"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Book Another Session
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
