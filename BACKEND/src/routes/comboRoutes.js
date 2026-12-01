
import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

import {
  getActiveCombos,
  getAllCombos,
  getComboById,
  createCombo,
  updateCombo,
  deleteCombo,
} from "../controllers/comboController.js";

const router = express.Router();

// Customer - Get active combos
router.get("/active", getActiveCombos);

// Admin - Get all combos
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllCombos
);

// Get single combo
router.get("/:id", getComboById);

// Admin - Create combo
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createCombo
);

// Admin - Update combo
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateCombo
);

// Admin - Delete combo
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteCombo
);

export default router;
