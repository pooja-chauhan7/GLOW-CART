
import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import optionalAuthMiddleware from "../middlewares/optionalAuthMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

import {
  createOrder,
  getOrders,
  getMyOrders,
  getMyOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// Guest + Logged-in Customer Checkout
router.post("/", optionalAuthMiddleware, createOrder);

// Customer - Get Own Orders
router.get("/my-orders", authMiddleware, getMyOrders);

// Customer - Get Single Order
router.get("/my-orders/:id", authMiddleware, getMyOrderById);

// Admin - Get All Orders
router.get("/", authMiddleware, adminMiddleware, getOrders);

// Admin - Update Order Status
router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

export default router;
