
import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import customerMiddleware from "../middlewares/customerMiddleware.js";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  syncWishlist,
} from "../controllers/wishlistController.js";

const router = express.Router();

// Customer-only wishlist routes
router.use(authMiddleware, customerMiddleware);

router.get("/", getWishlist);
router.post("/", addToWishlist);
router.post("/sync", syncWishlist);
router.delete("/:productId", removeFromWishlist);
router.delete("/", clearWishlist);

export default router;
