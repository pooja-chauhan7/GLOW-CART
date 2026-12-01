
import express from "express";

import {
  getPolicies,
  getPolicyBySlug,
  savePolicy,
  deletePolicy,
} from "../controllers/policyController.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

const router = express.Router();

// Public routes - customers can view policies
router.get("/", getPolicies);
router.get("/:slug", getPolicyBySlug);

// Admin protected routes
router.post(
  "/save",
  authMiddleware,
  adminMiddleware,
  savePolicy
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deletePolicy
);

export default router;
