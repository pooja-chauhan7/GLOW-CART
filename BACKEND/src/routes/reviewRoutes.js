
import express from "express";

import {
  createReview,
  getProductReviews,
  getMyProductReview,
  updateMyReview,
  getAllReviewsAdmin,
  updateReviewStatus,
  replyToReview,
  deleteReview,
} from "../controllers/reviewController.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

const router = express.Router();

// ==========================================
// ADMIN ROUTES
// ==========================================

// ADMIN: Get all reviews
router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  getAllReviewsAdmin
);

// ADMIN: Approve or reject review
router.patch(
  "/admin/:id/status",
  authMiddleware,
  adminMiddleware,
  updateReviewStatus
);

// ADMIN: Reply to review
router.patch(
  "/admin/:id/reply",
  authMiddleware,
  adminMiddleware,
  replyToReview
);

// ADMIN: Delete review
router.delete(
  "/admin/:id",
  authMiddleware,
  adminMiddleware,
  deleteReview
);

// ==========================================
// CUSTOMER ROUTES
// ==========================================

// CUSTOMER: Get own review
router.get(
  "/:productId/my-review",
  authMiddleware,
  getMyProductReview
);

// CUSTOMER: Submit review
router.post(
  "/",
  authMiddleware,
  createReview
);

// CUSTOMER: Update own review
router.put(
  "/:id",
  authMiddleware,
  updateMyReview
);

// ==========================================
// PUBLIC ROUTES
// ==========================================

// PUBLIC: Get approved reviews for a product
router.get(
  "/:productId",
  getProductReviews
);

export default router;
