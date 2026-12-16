"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  formatISTDateLabel,
  validateCustomerDetails,
  validateCustomerField,
} from "@/lib/booking-validation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function StepDetailsReview({
  headingRef,
  program,
  location,
  sessionType,
  schedule,
  customer,
  submitting,
  submitError,
  onCustomerChange,
  onBack,
  onEditStep,
  onSubmitBooking,
}) {
  const [touched, setTouched] = useState({
    customerName: false,
    customerEmail: false,
    customerPhone: false,
  });
  const [clientErrors, setClientErrors] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);

  const serverFieldErrors = submitError?.fieldErrors || {};
  const displayErrors = {
    customerName: clientErrors.customerName || serverFieldErrors.customerName || "",
    customerEmail:
      clientErrors.customerEmail || serverFieldErrors.customerEmail || "",
    customerPhone:
      clientErrors.customerPhone || serverFieldErrors.customerPhone || "",
  };

  function handleFieldChange(field, value) {
    onCustomerChange(field, value);
    if (clientErrors[field]) {
      setClientErrors((prev) => ({
        ...prev,
        [field]: validateCustomerField(field, value),
      }));
    }
  }

  function handleFieldBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setClientErrors((prev) => ({
      ...prev,
      [field]: validateCustomerField(field, customer[field]),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const result = validateCustomerDetails(customer);
    setTouched({
      customerName: true,
      customerEmail: true,
      customerPhone: true,
    });
    setClientErrors(result.errors);

    if (!result.isValid) {
      if (result.errors.customerName) {
        nameRef.current?.focus();
      } else if (result.errors.customerEmail) {
        emailRef.current?.focus();
      } else if (result.errors.customerPhone) {
        phoneRef.current?.focus();
      }
      return;
    }

    await onSubmitBooking();
  }

  const slotConflictCodes = new Set([
    "SLOT_FULL",
    "SCHEDULE_UNAVAILABLE",
    "SCHEDULE_PAST",
    "SCHEDULE_INCONSISTENT",
  ]);
  const isSlotConflict = slotConflictCodes.has(submitError?.code);

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-2">
        <CardTitle
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-2xl font-bold tracking-tight focus:outline-none"
        >
          Step 3: Guest Details & Final Review
        </CardTitle>
        <CardDescription>
          Enter your contact details and verify your booking summary before confirming.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {submitError ? (
          <Alert variant="destructive" role="alert">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <div className="space-y-2">
              <AlertTitle>{submitError.title || "Unable to complete booking"}</AlertTitle>
              <AlertDescription>{submitError.message}</AlertDescription>
              {isSlotConflict || submitError.code === "DUPLICATE_BOOKING" ? (
                <div className="pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onEditStep(2)}
                    className="border-destructive-border bg-background text-foreground hover:bg-muted"
                  >
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    Choose Another Time Slot
                  </Button>
                </div>
              ) : null}
            </div>
          </Alert>
        ) : null}

        <div className="rounded-xl border border-border bg-muted/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Review Selected Session
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onEditStep(1)}
                disabled={submitting}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Service
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onEditStep(2)}
                disabled={submitting}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Schedule
              </Button>
            </div>
          </div>

          <Separator className="my-3" />

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Program</dt>
              <dd className="font-medium text-foreground">{program?.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Studio Location</dt>
              <dd className="font-medium text-foreground">
                {location?.name} ({location?.city})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Session Format</dt>
              <dd className="font-medium text-foreground">
                {sessionType === "GROUP_CLASS"
                  ? "Group Class"
                  : "One-on-One Personal Training"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Trainer</dt>
              <dd className="font-medium text-foreground">
                {schedule?.trainer?.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Date (IST)</dt>
              <dd className="font-medium text-foreground">
                {schedule?.sessionDate
                  ? formatISTDateLabel(schedule.sessionDate)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Time Slot</dt>
              <dd className="font-medium text-foreground">
                {schedule
                  ? `${schedule.startTime} – ${schedule.endTime} IST`
                  : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <fieldset className="space-y-4">
            <legend className="font-heading text-base font-semibold text-foreground">
              Your Contact Information
            </legend>

            <div className="space-y-2">
              <Label htmlFor="booking-customer-name">
                Full Name{" "}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </Label>
              <Input
                ref={nameRef}
                id="booking-customer-name"
                name="customerName"
                type="text"
                autoComplete="name"
                required
                disabled={submitting}
                placeholder="e.g. Aarav Sharma"
                value={customer.customerName}
                onChange={(e) => handleFieldChange("customerName", e.target.value)}
                onBlur={() => handleFieldBlur("customerName")}
                aria-invalid={Boolean(displayErrors.customerName)}
                aria-describedby={
                  displayErrors.customerName
                    ? "booking-customer-name-error"
                    : "booking-customer-name-hint"
                }
              />
              {displayErrors.customerName ? (
                <p
                  id="booking-customer-name-error"
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {displayErrors.customerName}
                </p>
              ) : (
                <p
                  id="booking-customer-name-hint"
                  className="text-xs text-muted-foreground"
                >
                  {touched.customerName ? "Valid full name entered." : "Use 2 to 80 characters."}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="booking-customer-email">
                  Email Address{" "}
                  <span aria-hidden="true" className="text-destructive">
                    *
                  </span>
                </Label>
                <Input
                  ref={emailRef}
                  id="booking-customer-email"
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={submitting}
                  placeholder="e.g. aarav@example.com"
                  value={customer.customerEmail}
                  onChange={(e) =>
                    handleFieldChange("customerEmail", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("customerEmail")}
                  aria-invalid={Boolean(displayErrors.customerEmail)}
                  aria-describedby={
                    displayErrors.customerEmail
                      ? "booking-customer-email-error"
                      : "booking-customer-email-hint"
                  }
                />
                {displayErrors.customerEmail ? (
                  <p
                    id="booking-customer-email-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {displayErrors.customerEmail}
                  </p>
                ) : (
                  <p
                    id="booking-customer-email-hint"
                    className="text-xs text-muted-foreground"
                  >
                    Used only to associate your booking reference.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="booking-customer-phone">
                  Phone Number{" "}
                  <span aria-hidden="true" className="text-destructive">
                    *
                  </span>
                </Label>
                <Input
                  ref={phoneRef}
                  id="booking-customer-phone"
                  name="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  required
                  disabled={submitting}
                  placeholder="e.g. +91 98765 43210"
                  value={customer.customerPhone}
                  onChange={(e) =>
                    handleFieldChange("customerPhone", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("customerPhone")}
                  aria-invalid={Boolean(displayErrors.customerPhone)}
                  aria-describedby={
                    displayErrors.customerPhone
                      ? "booking-customer-phone-error"
                      : "booking-customer-phone-hint"
                  }
                />
                {displayErrors.customerPhone ? (
                  <p
                    id="booking-customer-phone-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {displayErrors.customerPhone}
                  </p>
                ) : (
                  <p
                    id="booking-customer-phone-hint"
                    className="text-xs text-muted-foreground"
                  >
                    Include 7 to 15 digits with optional + prefix.
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>
              Your booking is processed safely with duplicate-submission protection and atomic seat reservation. No payment or account sign-in is required to complete your reservation.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={submitting}
              onClick={onBack}
              className="w-full sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Schedule
            </Button>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              aria-busy={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Confirming Booking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirm Booking
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
