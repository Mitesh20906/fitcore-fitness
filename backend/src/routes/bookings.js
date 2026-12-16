const express = require("express");
const {
  createBookingSchema,
  bookingReferenceParamSchema,
} = require("../validators/apiSchemas");
const { validateBody, validateParams } = require("../middleware/validate");
const {
  bookingCreateLimiter,
  bookingLookupLimiter,
} = require("../middleware/rateLimiters");
const {
  createBooking,
  getBookingConfirmation,
} = require("../services/bookingService");

const router = express.Router();

router.post(
  "/",
  bookingCreateLimiter,
  validateBody(createBookingSchema),
  async (req, res, next) => {
    try {
      const result = await createBooking(req.validatedBody);
      res.status(result.statusCode).json({
        booking: result.booking,
        confirmationToken: result.confirmationToken,
        idempotentReplay: result.isIdempotentReplay,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get(
  "/:reference",
  bookingLookupLimiter,
  validateParams(bookingReferenceParamSchema),
  async (req, res, next) => {
    try {
      const token = req.get("X-Confirmation-Token");
      const booking = await getBookingConfirmation(
        req.validatedParams.reference,
        token
      );
      res.status(200).json({ booking });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
