
import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

import { getAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

// Admin - Get Analytics
router.get("/", authMiddleware, adminMiddleware, getAnalytics);

export default router;
