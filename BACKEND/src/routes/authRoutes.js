
import express from "express";
import {
  registerUser,
  loginUser,
  getAllCustomers,
} from "../controllers/authControllers.js";

import verifyOtp from "../controllers/verifyOtp.js";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/forgotPassword.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyOtp);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// ADMIN - Get All Customers
router.get("/customers", authMiddleware, adminMiddleware, getAllCustomers);

export default router;
