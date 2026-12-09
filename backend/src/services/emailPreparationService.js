/**
 * Phase 2 email preparation hook.
 * Actual Nodemailer SMTP delivery is intentionally deferred to Phase 6.
 * Bookings are created with emailStatus = "PENDING" until Phase 6 integration.
 */
async function prepareBookingConfirmationEmail(bookingSummary) {
  return {
    emailStatus: bookingSummary.emailStatus || "PENDING",
    queuedForPhase6: true,
  };
}

module.exports = {
  prepareBookingConfirmationEmail,
};
