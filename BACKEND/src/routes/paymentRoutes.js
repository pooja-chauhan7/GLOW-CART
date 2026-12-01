
import express from "express";
import optionalAuthMiddleware from "../middlewares/optionalAuthMiddleware.js";

import {
  createCheckoutSession,
   verifyCheckoutSession,
} from "../controllers/paymentController.js";

const router = express.Router();

// Guest + Logged-in Customer Online Payment
router.post(
  "/create-checkout-session",
  optionalAuthMiddleware,
  createCheckoutSession
);
router.get("/verify-session", verifyCheckoutSession);
export default router;