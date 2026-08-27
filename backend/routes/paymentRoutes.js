const express = require("express");

const {
    createCheckoutSession,
    verifyPayment
} = require("../controllers/paymentController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// =========================================
// CREATE STRIPE CHECKOUT SESSION
// =========================================

router.post(
    "/create-checkout-session",
    createCheckoutSession
);

// =========================================
// VERIFY PAYMENT + SAVE ORDER
// =========================================

router.get(
    "/verify-payment/:sessionId",
    authMiddleware,
    verifyPayment
);

module.exports = router;