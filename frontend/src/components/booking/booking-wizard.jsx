"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ApiError,
  createBooking,
  fetchLocations,
  fetchPrograms,
  fetchTrainers,
} from "@/lib/api";
import { saveConfirmationAccess } from "@/lib/booking-storage";
import {
  buildBookingFingerprint,
  createUuidV4,
  getISTDateWindow,
  normalizeCustomerDetails,
} from "@/lib/booking-validation";
import BookingStepper from "@/components/booking/booking-stepper";
import BookingSummarySidebar from "@/components/booking/booking-summary-sidebar";
import StepDetailsReview from "@/components/booking/step-details-review";
import StepScheduleSelection from "@/components/booking/step-schedule-selection";
import StepServiceSelection from "@/components/booking/step-service-selection";

function mapSubmitError(err) {
  if (!(err instanceof ApiError)) {
    return {
      code: "UNKNOWN_ERROR",
      title: "Unable to complete booking",
      message: "An unexpected error occurred. Please review your details and try again.",
      fieldErrors: {},
    };
  }

  const fieldErrors = {};
  if (Array.isArray(err.details)) {
    for (const issue of err.details) {
      if (issue?.field && issue?.message && !fieldErrors[issue.field]) {
        fieldErrors[issue.field] = issue.message;
      }
    }
  }

  switch (err.code) {
    case "SLOT_FULL":
      return {
        code: err.code,
        title: "This time slot just filled up",
        message:
          "Another member reserved the last available seat before your confirmation completed. Please choose another time slot.",
        fieldErrors,
      };
    case "SCHEDULE_UNAVAILABLE":
    case "SCHEDULE_PAST":
    case "SCHEDULE_INCONSISTENT":
      return {
        code: err.code,
        title: "Selected session is no longer available",
        message:
          err.message ||
          "This session is no longer open for booking. Please select another time slot.",
        fieldErrors,
      };
    case "DUPLICATE_BOOKING":
      return {
        code: err.code,
        title: "Duplicate booking detected",
        message:
          "A booking already exists for this email address and time slot. Pick a different time slot or use another email address.",
        fieldErrors,
      };
    case "RATE_LIMITED":
      return {
        code: err.code,
        title: "Too many booking requests",
        message:
          "You have reached the temporary booking attempt limit. Please wait a moment before trying again.",
        fieldErrors,
      };
    case "VALIDATION_ERROR":
      return {
        code: err.code,
        title: "Please review your contact details",
        message: err.message || "Some entered fields need correction.",
        fieldErrors,
      };
    case "NETWORK_ERROR":
      return {
        code: err.code,
        title: "Connection unavailable",
        message:
          "We could not reach the FitCore booking service. Your entered details are preserved so you can safely retry.",
        fieldErrors,
      };
    default:
      return {
        code: err.code || "API_ERROR",
        title: "Booking could not be confirmed",
        message:
          err.message ||
          "We could not process your reservation right now. Please try again.",
        fieldErrors,
      };
  }
}

export default function BookingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const programParam = searchParams.get("program") || "";
  const locationParam = searchParams.get("location") || "";
  const trainerParam = searchParams.get("trainer") || "";
  const querySignature = `${programParam}|${locationParam}|${trainerParam}`;

  const [catalog, setCatalog] = useState({
    loading: true,
    error: "",
    programs: [],
    locations: [],
    trainers: [],
  });
  const [catalogReloadCount, setCatalogReloadCount] = useState(0);

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [selectedSessionType, setSelectedSessionType] = useState("");
  const [preselectedTrainer, setPreselectedTrainer] = useState(null);
  const [invalidParamNotice, setInvalidParamNotice] = useState("");

  const [selectedDate, setSelectedDate] = useState(() => getISTDateWindow(1)[0]);
  const [selectedTrainerId, setSelectedTrainerId] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  const [customer, setCustomer] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const appliedSignatureRef = useRef("");
  const attemptRef = useRef({ fingerprint: "", key: "" });
  const isSubmittingRef = useRef(false);
  const stepHeadingRef = useRef(null);

  const retryCatalog = useCallback(() => {
    setCatalog((prev) => ({ ...prev, loading: true, error: "" }));
    setCatalogReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve()
      .then(() =>
        Promise.all([
          fetchPrograms({}, { signal: controller.signal }),
          fetchLocations({ signal: controller.signal }),
          trainerParam
            ? fetchTrainers({}, { signal: controller.signal })
            : Promise.resolve([]),
        ]),
      )
      .then(([programs, locations, trainers]) => {
        if (controller.signal.aborted) return;

        const safePrograms = Array.isArray(programs) ? programs : [];
        const safeLocations = Array.isArray(locations) ? locations : [];
        const safeTrainers = Array.isArray(trainers) ? trainers : [];

        setCatalog({
          loading: false,
          error: "",
          programs: safePrograms,
          locations: safeLocations,
          trainers: safeTrainers,
        });

        if (appliedSignatureRef.current !== querySignature) {
          appliedSignatureRef.current = querySignature;
          const warnings = [];

          const matchedProgram = programParam
            ? safePrograms.find((p) => p.id === programParam) || null
            : null;
          if (programParam && !matchedProgram) {
            warnings.push("requested program is unavailable");
          }

          let matchedLocation = locationParam
            ? safeLocations.find((l) => l.id === locationParam) || null
            : null;
          if (locationParam && !matchedLocation) {
            warnings.push("requested studio location is unavailable");
          }

          const matchedTrainer = trainerParam
            ? safeTrainers.find((t) => t.id === trainerParam) || null
            : null;
          if (trainerParam && !matchedTrainer) {
            warnings.push("requested trainer is unavailable");
          }

          let effectiveTrainer = matchedTrainer;
          if (
            matchedTrainer &&
            matchedLocation &&
            matchedTrainer.location?.id !== matchedLocation.id
          ) {
            warnings.push(
              `${matchedTrainer.fullName} is based at ${matchedTrainer.location?.name} rather than ${matchedLocation.name}`,
            );
            effectiveTrainer = null;
          }

          if (!matchedLocation && effectiveTrainer?.location?.id) {
            matchedLocation =
              safeLocations.find((l) => l.id === effectiveTrainer.location.id) ||
              null;
          }

          let nextSessionType = "";
          if (matchedProgram) {
            if (
              matchedProgram.supportsGroup &&
              !matchedProgram.supportsOneOnOne
            ) {
              nextSessionType = "GROUP_CLASS";
            } else if (
              !matchedProgram.supportsGroup &&
              matchedProgram.supportsOneOnOne
            ) {
              nextSessionType = "ONE_ON_ONE";
            } else if (effectiveTrainer) {
              nextSessionType = "ONE_ON_ONE";
            }
          } else if (effectiveTrainer) {
            nextSessionType = "ONE_ON_ONE";
          }

          setSelectedProgramId(matchedProgram?.id || "");
          setSelectedLocationId(matchedLocation?.id || "");
          setSelectedSessionType(nextSessionType);
          setPreselectedTrainer(effectiveTrainer);
          setSelectedTrainerId(
            nextSessionType === "GROUP_CLASS" ? "" : effectiveTrainer?.id || "",
          );
          setInvalidParamNotice(
            warnings.length > 0
              ? `Note: ${warnings.join("; ")}. Please review your selections below.`
              : "",
          );
        }
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === "REQUEST_ABORTED") {
          return;
        }
        setCatalog((prev) => ({
          ...prev,
          loading: false,
          error:
            err?.message ||
            "Unable to load FitCore programs and studio locations right now.",
        }));
      });

    return () => controller.abort();
  }, [
    catalogReloadCount,
    programParam,
    locationParam,
    trainerParam,
    querySignature,
  ]);

  const selectedProgram = useMemo(
    () => catalog.programs.find((p) => p.id === selectedProgramId) || null,
    [catalog.programs, selectedProgramId],
  );
  const selectedLocation = useMemo(
    () => catalog.locations.find((l) => l.id === selectedLocationId) || null,
    [catalog.locations, selectedLocationId],
  );
  const effectivePreselectedTrainer = useMemo(() => {
    if (!preselectedTrainer) return null;
    if (
      selectedLocationId &&
      preselectedTrainer.location?.id !== selectedLocationId
    ) {
      return null;
    }
    return preselectedTrainer;
  }, [preselectedTrainer, selectedLocationId]);

  function focusStepHeading() {
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        stepHeadingRef.current?.focus();
      });
    }
  }

  function goToStep(step) {
    if (step < 3) {
      setSubmitError(null);
    }
    if (step === 2 && submitError?.code === "SLOT_FULL") {
      setSelectedSchedule(null);
    }
    setCurrentStep(step);
    focusStepHeading();
  }

  function handleSelectProgram(nextProgramId) {
    const nextProgram = catalog.programs.find((p) => p.id === nextProgramId);
    setSelectedProgramId(nextProgramId);
    setSelectedSchedule(null);
    setSubmitError(null);

    if (!nextProgram) {
      setSelectedSessionType("");
      return;
    }

    let nextType = selectedSessionType;
    if (nextProgram.supportsGroup && !nextProgram.supportsOneOnOne) {
      nextType = "GROUP_CLASS";
    } else if (!nextProgram.supportsGroup && nextProgram.supportsOneOnOne) {
      nextType = "ONE_ON_ONE";
    } else if (
      (nextType === "GROUP_CLASS" && !nextProgram.supportsGroup) ||
      (nextType === "ONE_ON_ONE" && !nextProgram.supportsOneOnOne)
    ) {
      nextType = "";
    }

    setSelectedSessionType(nextType);
    if (nextType === "GROUP_CLASS") {
      setSelectedTrainerId("");
    }
  }

  function handleSelectLocation(nextLocationId) {
    setSelectedLocationId(nextLocationId);
    setSelectedSchedule(null);
    setSubmitError(null);

    if (
      preselectedTrainer &&
      preselectedTrainer.location?.id !== nextLocationId &&
      selectedTrainerId === preselectedTrainer.id
    ) {
      setSelectedTrainerId("");
    } else if (
      preselectedTrainer &&
      preselectedTrainer.location?.id === nextLocationId &&
      selectedSessionType === "ONE_ON_ONE" &&
      !selectedTrainerId
    ) {
      setSelectedTrainerId(preselectedTrainer.id);
    } else {
      setSelectedTrainerId("");
    }
  }

  function handleSelectSessionType(nextType) {
    setSelectedSessionType(nextType);
    setSelectedSchedule(null);
    setSubmitError(null);

    if (nextType === "GROUP_CLASS") {
      setSelectedTrainerId("");
    } else if (
      nextType === "ONE_ON_ONE" &&
      effectivePreselectedTrainer?.id &&
      !selectedTrainerId
    ) {
      setSelectedTrainerId(effectivePreselectedTrainer.id);
    }
  }

  const handleSelectDate = useCallback((nextDate) => {
    setSelectedDate(nextDate);
    setSelectedSchedule(null);
    setSubmitError(null);
  }, []);

  const handleSelectTrainer = useCallback((nextTrainerId) => {
    setSelectedTrainerId(nextTrainerId);
    setSelectedSchedule(null);
    setSubmitError(null);
  }, []);

  const handleSelectSchedule = useCallback((slot) => {
    setSelectedSchedule(slot);
    setSubmitError(null);
  }, []);

  function handleCustomerChange(field, value) {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (submitError) {
      setSubmitError((prev) =>
        prev
          ? {
              ...prev,
              fieldErrors: {
                ...prev.fieldErrors,
                [field]: "",
              },
            }
          : null,
      );
    }
  }

  async function handleSubmitBooking() {
    if (isSubmittingRef.current || !selectedSchedule?.id) return;

    const normalized = normalizeCustomerDetails(customer);
    const fingerprint = buildBookingFingerprint(selectedSchedule.id, normalized);

    if (
      attemptRef.current.fingerprint !== fingerprint ||
      !attemptRef.current.key
    ) {
      attemptRef.current = {
        fingerprint,
        key: createUuidV4(),
      };
    }

    isSubmittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await createBooking({
        scheduleId: selectedSchedule.id,
        idempotencyKey: attemptRef.current.key,
        ...normalized,
      });

      if (!response?.booking?.bookingReference || !response?.confirmationToken) {
        throw new ApiError(
          "Incomplete booking confirmation returned by the server.",
          500,
          "INVALID_CONFIRMATION_RESPONSE",
        );
      }

      saveConfirmationAccess(
        response.booking.bookingReference,
        response.confirmationToken,
      );
      attemptRef.current = { fingerprint: "", key: "" };
      isSubmittingRef.current = false;
      setSubmitting(false);
      setSubmitError(null);
      setSelectedSchedule(null);
      setCustomer({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
      });
      setCurrentStep(1);
      router.push("/booking/confirmation");
    } catch (err) {
      if (err instanceof ApiError && err.code === "IDEMPOTENCY_KEY_CONFLICT") {
        attemptRef.current = { fingerprint: "", key: "" };
      }
      setSubmitError(mapSubmitError(err));
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  }

  const summaryTrainer =
    selectedSchedule?.trainer ||
    (selectedSessionType === "ONE_ON_ONE" &&
    selectedTrainerId &&
    effectivePreselectedTrainer?.id === selectedTrainerId
      ? effectivePreselectedTrainer
      : null);

  return (
    <div className="space-y-8">
      <BookingStepper
        currentStep={currentStep}
        onStepSelect={(step) => {
          if (!submitting && step < currentStep) {
            goToStep(step);
          }
        }}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          {currentStep === 1 ? (
            <StepServiceSelection
              headingRef={stepHeadingRef}
              programs={catalog.programs}
              locations={catalog.locations}
              loading={catalog.loading}
              error={catalog.error}
              onRetry={retryCatalog}
              selectedProgramId={selectedProgramId}
              selectedLocationId={selectedLocationId}
              selectedSessionType={selectedSessionType}
              preselectedTrainer={effectivePreselectedTrainer}
              invalidParamNotice={invalidParamNotice}
              onSelectProgram={handleSelectProgram}
              onSelectLocation={handleSelectLocation}
              onSelectSessionType={handleSelectSessionType}
              onNext={() => goToStep(2)}
            />
          ) : null}

          {currentStep === 2 ? (
            <StepScheduleSelection
              headingRef={stepHeadingRef}
              program={selectedProgram}
              location={selectedLocation}
              sessionType={selectedSessionType}
              selectedDate={selectedDate}
              selectedTrainerId={selectedTrainerId}
              selectedSchedule={selectedSchedule}
              onSelectDate={handleSelectDate}
              onSelectTrainer={handleSelectTrainer}
              onSelectSchedule={handleSelectSchedule}
              onBack={() => goToStep(1)}
              onNext={() => goToStep(3)}
            />
          ) : null}

          {currentStep === 3 ? (
            <StepDetailsReview
              headingRef={stepHeadingRef}
              program={selectedProgram}
              location={selectedLocation}
              sessionType={selectedSessionType}
              schedule={selectedSchedule}
              customer={customer}
              submitting={submitting}
              submitError={submitError}
              onCustomerChange={handleCustomerChange}
              onBack={() => goToStep(2)}
              onEditStep={(step) => goToStep(step)}
              onSubmitBooking={handleSubmitBooking}
            />
          ) : null}
        </div>

        <aside aria-label="Booking selection summary" className="min-w-0">
          <BookingSummarySidebar
            program={selectedProgram}
            location={selectedLocation}
            sessionType={selectedSessionType}
            selectedDate={selectedDate}
            schedule={selectedSchedule}
            trainer={summaryTrainer}
            customer={currentStep === 3 ? customer : null}
            currentStep={currentStep}
          />
        </aside>
      </div>
    </div>
  );
}
