
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/product.js";
import User from "../models/user.js";
import Coupon from "../models/Coupon.js";
import { sendOrderConfirmationEmail } from "../utils/emailService.js";
export const createOrder = async (req, res) => {
  let welcomeOfferClaimed = false;
  let couponUsageClaimed = false;

  const userId = req.user?.id || null;
  let claimedCouponId = null;
  let deductedStock = [];

  try {
    const { items, address, paymentMethod, couponCode } = req.body;

    // 1. Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // 2. Validate delivery address
    if (
      !address ||
      !address.fullName?.trim() ||
      !address.phone?.trim() ||
      !address.email?.trim() ||
      !address.addressLine?.trim() ||
      !address.city?.trim() ||
      !address.state?.trim() ||
      !address.pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete delivery details.",
      });
    }

    const email = address.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number.",
      });
    }

    if (!/^[1-9]\d{5}$/.test(address.pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid pincode.",
      });
    }

    // 3. COD only
    if (paymentMethod && !["COD", "Online"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (paymentMethod === "Online") {
      return res.status(400).json({
        success: false,
        message: "Online payment is not available yet.",
      });
    }

    // 4. Validate product IDs and quantities
    if (
      items.some(
        (item) =>
          !item ||
          !mongoose.isValidObjectId(item.product) ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1 ||
          Number(item.quantity) > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity.",
      });
    }

    const productIds = items.map((item) => item.product);

    const uniqueIds = [...new Set(productIds.map(String))];

    if (uniqueIds.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate cart products are not allowed.",
      });
    }

    // 5. Fetch actual products from database
    const products = await Product.find({
      _id: { $in: productIds },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products no longer exist.",
      });
    }

    // 6. Verify logged-in user
    let user = null;
    let previousOrder = null;
    let isWelcomeOfferEligible = false;

    if (userId) {
      user = await User.findById(userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found. Please login again.",
        });
      }

      previousOrder = await Order.exists({
        user: userId,
      });

      isWelcomeOfferEligible =
        !user.hasUsedWelcomeOffer && !previousOrder;
    }

    // 7. Calculate actual selling prices
    const orderItems = items.map((item) => {
      const product = products.find(
        (p) => p._id.toString() === String(item.product)
      );

      const quantity = Number(item.quantity);

      const originalPrice = Number(product.price || 0);
      const discountPercentage = Number(
        product.discountPercentage || 0
      );

      const discountPrice = Number(product.discountPrice || 0);

      const sellingPrice =
        discountPercentage > 0
          ? Number(
              (
                discountPrice > 0
                  ? discountPrice
                  : originalPrice -
                    (originalPrice * discountPercentage) / 100
              ).toFixed(2)
            )
          : originalPrice;

      if (
        !Number.isFinite(sellingPrice) ||
        sellingPrice < 0 ||
        !product.name
      ) {
        throw new Error("Invalid product price or name.");
      }

      return {
        product: product._id,
        name: product.name,
        price: sellingPrice,
        image: product.image || "",
        quantity,
      };
    });

    // 8. Calculate subtotal
    const subtotal = Number(
      orderItems
        .reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
        .toFixed(2)
    );

    if (subtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount.",
      });
    }

    let discountAmount = 0;
    let discountType = "NONE";
    let appliedCouponCode = "";

    // 9. Coupon validation and calculation
    if (couponCode?.trim()) {
      const normalizedCode = couponCode.trim().toUpperCase();

      const coupon = await Coupon.findOne({
        code: normalizedCode,
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: "Invalid coupon code.",
        });
      }

      if (!coupon.isActive) {
        return res.status(400).json({
          success: false,
          message: "This coupon is inactive.",
        });
      }

      if (new Date(coupon.expiryDate) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "This coupon has expired.",
        });
      }

      if (
        coupon.usageLimit > 0 &&
        coupon.usedCount >= coupon.usageLimit
      ) {
        return res.status(400).json({
          success: false,
          message: "Coupon usage limit reached.",
        });
      }

      if (subtotal < coupon.minOrderAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount is ₹${coupon.minOrderAmount}.`,
        });
      }

      if (coupon.discountType === "percentage") {
        discountAmount =
          (subtotal * coupon.discountValue) / 100;

        // maxDiscount 0 = unlimited
        if (coupon.maxDiscount > 0) {
          discountAmount = Math.min(
            discountAmount,
            coupon.maxDiscount
          );
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      discountAmount = Number(
        Math.min(discountAmount, subtotal).toFixed(2)
      );

      // Atomically claim coupon usage
      const usageFilter = {
        _id: coupon._id,
        isActive: true,
        expiryDate: { $gt: new Date() },
      };

      if (coupon.usageLimit > 0) {
        usageFilter.$expr = {
          $lt: ["$usedCount", "$usageLimit"],
        };
      }

      const claimedCoupon = await Coupon.findOneAndUpdate(
        usageFilter,
        { $inc: { usedCount: 1 } },
        { new: true }
      );

      if (!claimedCoupon) {
        return res.status(400).json({
          success: false,
          message: "Coupon is no longer available.",
        });
      }

      couponUsageClaimed = true;
      claimedCouponId = coupon._id;
      appliedCouponCode = coupon.code;
      discountType = "COUPON";
    } else if (isWelcomeOfferEligible && subtotal >= 499) {
      // 10% WELCOME offer for eligible logged-in customers
      const claimedUser = await User.findOneAndUpdate(
        {
          _id: userId,
          hasUsedWelcomeOffer: false,
        },
        {
          $set: { hasUsedWelcomeOffer: true },
        },
        { new: true }
      );

      if (claimedUser) {
        welcomeOfferClaimed = true;
        discountAmount = Number(
          (subtotal * 0.10).toFixed(2)
        );
        discountType = "WELCOME";
      }
    }

    // 10. Delivery calculation
    const deliveryCharge = subtotal >= 999 ? 0 : 49;

    const total = Number(
      (subtotal - discountAmount + deliveryCharge).toFixed(2)
    );
    // DEDUCT STOCK WHEN ORDER IS PLACED
for (const item of orderItems) {
  const updatedProduct = await Product.findOneAndUpdate(
    {
      _id: item.product,
      stock: { $gte: item.quantity },
    },
    {
      $inc: { stock: -item.quantity },
    },
    { new: true }
  );

  if (!updatedProduct) {
    const error = new Error(
      `Insufficient stock for product: ${item.name}`
    );
    error.statusCode = 400;
    throw error;
  }

  deductedStock.push({
    product: item.product,
    quantity: item.quantity,
  });
}

    // 11. Create order
    const order = await Order.create(
      {
      
      orderId: `GC${Date.now()}${Math.floor(
        Math.random() * 1000
      )}`,

      user: userId,

      items: orderItems,

      address: {
        fullName: address.fullName.trim(),
        phone: address.phone.trim(),
        email,
        addressLine: address.addressLine.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
      },

      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed",
stockDeducted: true,
statusHistory: [
  {
    status: "Placed",
    note: "Order placed successfully",
    changedAt: new Date(),
  },
],
      subtotal,
      discountAmount,
      discountType,
      couponCode: appliedCouponCode,
      deliveryCharge,
      total,
    });
    try {
  await sendOrderConfirmationEmail(order);
  console.log("Order confirmation email sent:", order.address.email);
} catch (emailError) {
  console.error("Order confirmation email failed:", emailError);
}

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);
// ROLLBACK STOCK IF ORDER CREATION FAILS
for (const item of deductedStock) {
  try {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    );
  } catch (rollbackError) {
    console.error("Stock rollback failed:", rollbackError);
  }
}
    // 12. Roll back coupon usage
    if (couponUsageClaimed && claimedCouponId) {
      await Coupon.updateOne(
        {
          _id: claimedCouponId,
          usedCount: { $gt: 0 },
        },
        {
          $inc: { usedCount: -1 },
        }
      );
    }

    // 13. Roll back welcome offer
    if (welcomeOfferClaimed && userId) {
      await User.updateOne(
        {
          _id: userId,
          hasUsedWelcomeOffer: true,
        },
        {
          $set: { hasUsedWelcomeOffer: false },
        }
      );
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: "Server error while creating order.",
    });
  }
};

// ADMIN - Get all orders
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully.",
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// CUSTOMER - Get logged-in customer's own orders
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (req.user?.role?.toLowerCase() === "admin") {
  return res.status(403).json({
    success: false,
    message: "Admins cannot access customer order history.",
  });
}

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to view your orders.",
      });
    }

    const orders = await Order.find({
      user: userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Your orders fetched successfully.",
      orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// CUSTOMER - Get single order by ID
// CUSTOMER - Get single order by ID
export const getMyOrderById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const orderId = req.params.id;

    // Block admin from customer order details
    if (req.user?.role?.toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admins cannot access customer order details.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to view your order.",
      });
    }

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    // Customer can access only their own order
    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully.",
      order,
    });
  } catch (error) {
    console.error("Get single order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};

// ADMIN - Update Order Status

// ADMIN - Update Order Status + Automatic Stock Deduction

export const updateOrderStatus = async (req, res) => {
  const { status, note = "" } = req.body;
  const orderId = req.params.id;

  const allowedStatuses = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const transitions = {
    Placed: ["Processing", "Cancelled"],
    Processing: ["Shipped", "Cancelled"],
    Shipped: ["Delivered"],
    Delivered: [],
    Cancelled: [],
  };

  if (!mongoose.isValidObjectId(orderId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedOrder = null;

    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      const allowedNextStatuses =
        transitions[order.orderStatus] || [];

      if (!allowedNextStatuses.includes(status)) {
        const error = new Error(
          `Cannot change order status from ${order.orderStatus} to ${status}.`
        );
        error.statusCode = 400;
        throw error;
      }

      // Restore stock only when cancelling
      if (status === "Cancelled" && order.stockDeducted) {
        for (const item of order.items) {
          const restoredProduct = await Product.findOneAndUpdate(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { new: true, session }
          );

          if (!restoredProduct) {
            const error = new Error(
              `Unable to restore stock for ${item.name}.`
            );
            error.statusCode = 400;
            throw error;
          }
        }

        order.stockDeducted = false;
      }

      order.orderStatus = status;

      // Save status timeline
      order.statusHistory.push({
        status,
        note: note.trim() || `Order status changed to ${status}`,
        changedAt: new Date(),
      });

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to update order status.",
    });
  } finally {
    await session.endSession();
  }
};

