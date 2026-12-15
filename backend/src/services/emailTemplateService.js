const { STUDIO_TIMEZONE } = require("../utils/datetime");

const HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
};

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[&<>"'/]/g, (char) => HTML_ESCAPE_MAP[char]);
}

function formatSessionTypeLabel(sessionType) {
  return sessionType === "ONE_ON_ONE"
    ? "One-on-One Personal Training"
    : "Group Class";
}

function formatISTDateDisplay(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T12:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: STUDIO_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function buildBookingConfirmationEmail(booking) {
  const customerName = booking?.customerName || "Member";
  const bookingReference = booking?.bookingReference || "";
  const status = booking?.status || "CONFIRMED";
  const programName = booking?.program?.name || "FitCore Session";
  const durationMinutes = booking?.program?.durationMinutes
    ? `${booking.program.durationMinutes} minutes`
    : "";
  const locationName = booking?.location?.name || "FitCore Studio";
  const locationAddress = [
    booking?.location?.addressLine,
    booking?.location?.city,
  ]
    .filter(Boolean)
    .join(", ");
  const sessionTypeLabel = formatSessionTypeLabel(booking?.sessionType);
  const trainerName = booking?.trainer?.fullName || "Assigned Studio Coach";
  const trainerSpecialty = booking?.trainer?.specialty || "";
  const formattedDate = formatISTDateDisplay(booking?.sessionDate);
  const timeRange = `${booking?.startTime || ""} – ${booking?.endTime || ""} IST (${
    booking?.timezone || STUDIO_TIMEZONE
  })`;

  const subject = `FitCore Booking Confirmed — ${bookingReference} (${programName})`;

  const text = [
    `FitCore Fitness — Train Strong. Live Better.`,
    ``,
    `Hello ${customerName},`,
    ``,
    `Your training session reservation is ${status}.`,
    ``,
    `Booking Reference: ${bookingReference}`,
    `Booking Status: ${status}`,
    `Program: ${programName}${durationMinutes ? ` (${durationMinutes})` : ""}`,
    `Session Type: ${sessionTypeLabel}`,
    `Studio Location: ${locationName}${locationAddress ? ` — ${locationAddress}` : ""}`,
    `Trainer: ${trainerName}${trainerSpecialty ? ` (${trainerSpecialty})` : ""}`,
    `Date: ${formattedDate}`,
    `Time: ${timeRange}`,
    ``,
    `Arrival Instructions:`,
    `- Please arrive 10-15 minutes prior to your scheduled session.`,
    `- Present your booking reference (${bookingReference}) at the studio front desk.`,
    `- Wear comfortable athletic attire and bring a refillable water bottle.`,
    ``,
    `Need to change plans? Please contact your selected FitCore studio desk directly.`,
    ``,
    `FitCore Fitness`,
  ].join("\n");

  const safeName = escapeHtml(customerName);
  const safeRef = escapeHtml(bookingReference);
  const safeStatus = escapeHtml(status);
  const safeProgram = escapeHtml(programName);
  const safeDuration = escapeHtml(durationMinutes);
  const safeSessionType = escapeHtml(sessionTypeLabel);
  const safeLocation = escapeHtml(locationName);
  const safeAddress = escapeHtml(locationAddress);
  const safeTrainer = escapeHtml(trainerName);
  const safeSpecialty = escapeHtml(trainerSpecialty);
  const safeDate = escapeHtml(formattedDate);
  const safeTime = escapeHtml(timeRange);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8FAFC;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#C2410C;padding:24px 28px;color:#FFFFFF;">
              <p style="margin:0;font-size:20px;font-weight:700;letter-spacing:-0.01em;">FitCore Fitness</p>
              <p style="margin:4px 0 0 0;font-size:13px;color:#FFEDD5;">Train Strong. Live Better.</p>
            </td>
          </tr>

          <tr>
            <td style="padding:28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 12px;background-color:#DCFCE7;color:#166534;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.04em;">
                      ${safeStatus}
                    </span>
                    <h1 style="margin:14px 0 8px 0;font-size:22px;line-height:1.3;color:#111827;">Your Session Is Reserved</h1>
                    <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#475569;">
                      Hi <strong style="color:#111827;">${safeName}</strong>, thank you for booking with FitCore Fitness. Please keep your unique booking reference handy for studio check-in.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="background-color:#FFF7ED;border:1px solid #FDBA74;border-radius:10px;padding:16px 20px;">
                    <p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#9A3412;">Booking Reference</p>
                    <p style="margin:6px 0 0 0;font-family:'Courier New',Courier,monospace;font-size:22px;font-weight:700;letter-spacing:0.06em;color:#C2410C;">
                      ${safeRef}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding-top:22px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:10px;">
                      <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;width:36%;font-size:13px;font-weight:600;color:#475569;">Program</td>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;font-weight:600;color:#111827;">
                          ${safeProgram}${safeDuration ? ` <span style="font-weight:400;color:#475569;">(${safeDuration})</span>` : ""}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Session Type</td>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#111827;">${safeSessionType}</td>
                      </tr>
                      <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Studio Location</td>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#111827;">
                          <strong>${safeLocation}</strong>${safeAddress ? `<br /><span style="font-size:13px;color:#475569;">${safeAddress}</span>` : ""}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Assigned Trainer</td>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#111827;">
                          ${safeTrainer}${safeSpecialty ? `<br /><span style="font-size:13px;color:#475569;">${safeSpecialty}</span>` : ""}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;">Date</td>
                        <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#111827;">${safeDate}</td>
                      </tr>
                      <tr>
                        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#475569;">Time</td>
                        <td style="padding:12px 16px;font-size:14px;font-weight:600;color:#111827;">${safeTime}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding-top:22px;">
                    <div style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 18px;">
                      <p style="margin:0 0 8px 0;font-size:14px;font-weight:700;color:#111827;">Arrival Instructions</p>
                      <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.65;color:#475569;">
                        <li>Please arrive 10&ndash;15 minutes prior to your scheduled session start time.</li>
                        <li>Present your booking reference (<strong style="color:#111827;">${safeRef}</strong>) at the front desk.</li>
                        <li>Wear supportive athletic footwear and bring a personal water bottle and towel.</li>
                      </ul>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="background-color:#1F2937;padding:18px 28px;color:#CBD5E1;font-size:12px;line-height:1.5;">
              <p style="margin:0;color:#F8FAFC;font-weight:600;">FitCore Fitness Studios</p>
              <p style="margin:4px 0 0 0;">This confirmation was generated for your studio reservation. Do not reply directly if using a no-reply address; please contact your studio reception for schedule assistance.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject,
    text,
    html,
  };
}

module.exports = {
  escapeHtml,
  formatISTDateDisplay,
  formatSessionTypeLabel,
  buildBookingConfirmationEmail,
};
