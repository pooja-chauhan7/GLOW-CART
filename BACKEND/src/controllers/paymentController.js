
import mongoose from "mongoose";
import stripe from "../config/stripe.js";
import Order from "../models/Order.js";
import Product from "../models/product.js";
import User from "../models/user.js";
import Coupon from "../models/Coupon.js";

const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5173";

// Release coupon and welcome offer if payment expires or fails
const releaseReservedBenefits = async (order) => {
  if (order.couponCode) {
    await Coupon.updateOne(
      {
        code: order.couponCode,
        usedCount: { $gt: 0 },
      },
      {
        $inc: { usedCount: -1 },
      }
    );
  }

  if (order.discountType === "WELCOME" && order.user) {
    const anotherWelcomeOrder = await Order.exists({
      _id: { $ne: order._id },
      user: order.user,
      discountType: "WELCOME",
      paymentStatus: { $in: ["Pending", "Paid"] },
    });

    if (!anotherWelcomeOrder) {
      await User.updateOne(
        { _id: order.user },
        { $set: { hasUsedWelcomeOffer: false } }
      );
    }
  }
};

// CREATE STRIPE CHECKOUT SESSION
export const createCheckoutSession = async (req, res) => {
  let order = null;
  let claimedCouponId = null;
  let welcomeOfferClaimed = false;

  const userId = req.user?.id || null;

  try {
    const { items, address, couponCode } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // Validate address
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

    // Validate product IDs and quantities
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

    // Fetch actual products
    const products = await Product.find({
      _id: { $in: productIds },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products no longer exist.",
      });
    }

    // Verify logged-in user
    let user = null;
    let isWelcomeOfferEligible = false;

    if (userId) {
      user = await User.findById(userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found. Please login again.",
        });
      }

      const previousOrder = await Order.exists({
        user: userId,
      });

      isWelcomeOfferEligible =
        !user.hasUsedWelcomeOffer && !previousOrder;
    }

    // Calculate actual product prices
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
        sellingPrice <= 0 ||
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

    // Coupon validation and reservation
    if (couponCode?.trim()) {
      const normalizedCode = couponCode.trim().toUpperCase();

      const coupon = await Coupon.findOne({
        code: normalizedCode,
      });

      if (!coupon || !coupon.isActive) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive coupon.",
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

      claimedCouponId = coupon._id;
      appliedCouponCode = coupon.code;
      discountType = "COUPON";
    } else if (isWelcomeOfferEligible && subtotal >= 499) {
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
          (subtotal * 0.1).toFixed(2)
        );
        discountType = "WELCOME";
      }
    }

    // Calculate delivery and final total
    const deliveryCharge = subtotal >= 999 ? 0 : 49;

    const total = Number(
      (subtotal - discountAmount + deliveryCharge).toFixed(2)
    );

    if (total <= 0) {
      throw new Error("Invalid payment amount.");
    }

    // Create pending online order
    order = await Order.create({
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

      paymentMethod: "Online",
      paymentStatus: "Pending",
      orderStatus: "Placed",

      subtotal,
      discountAmount,
      discountType,
      couponCode: appliedCouponCode,
      deliveryCharge,
      total,
    });

    // Create Stripe session
   const session = await stripe.checkout.sessions.create({
  mode: "payment",
  customer_email: email,

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `Glow Cart Order ${order.orderId}`,
              description: "Glow Cart beauty products",
            },
            unit_amount: Math.round(total * 100),
          },
          quantity: 1,
        },
      ],

      metadata: {
        orderMongoId: order._id.toString(),
        orderId: order.orderId,
      },

      success_url:
        `${FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url:
        `${FRONTEND_URL}/checkout?payment=cancelled&orderId=${order._id}`,
    });

    order.stripeSessionId = session.id;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Stripe checkout session created.",
      url: session.url,
    });
  } catch (error) {
    console.error("Create checkout session error:", error);

    // Roll back reserved coupon
    if (claimedCouponId) {
      await Coupon.updateOne(
        {
          _id: claimedCouponId,
          usedCount: { $gt: 0 },
        },
        { $inc: { usedCount: -1 } }
      );
    }

    // Roll back reserved welcome offer
    if (welcomeOfferClaimed && userId) {
      await User.updateOne(
        {
          _id: userId,
          hasUsedWelcomeOffer: true,
        },
        { $set: { hasUsedWelcomeOffer: false } }
      );
    }

    // Remove order if Stripe session creation failed
    if (order) {
      await Order.deleteOne({ _id: order._id });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to start online payment.",
    });
  }
};

// STRIPE WEBHOOK
export const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Stripe webhook signature error:", error.message);

    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    const session = event.data.object;

    if (event.type === "checkout.session.completed") {
      const order = await Order.findOne({
        stripeSessionId: session.id,
      });

      if (order && session.payment_status === "paid") {
        order.paymentStatus = "Paid";

        order.stripePaymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id || null;

        await order.save();
      }
    }

    if (
      event.type === "checkout.session.expired" ||
      event.type === "checkout.session.async_payment_failed"
    ) {
      const order = await Order.findOne({
        stripeSessionId: session.id,
      });

      if (order && order.paymentStatus === "Pending") {
        order.paymentStatus = "Failed";
        await order.save();

        await releaseReservedBenefits(order);
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed.",
    });
  }
};
// VERIFY STRIPE CHECKOUT SESSION
export const verifyCheckoutSession = async (req, res) => {
  try {
    const { session_id } = req.query;

    if (!session_id) {
      return res.status(400).json({
        success: false,
        message: "Stripe session ID is required.",
      });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);
    console.log("STRIPE SESSION:", session.id);
console.log("STRIPE PAYMENT STATUS:", session.payment_status);
console.log("STRIPE SESSION STATUS:", session.status);
console.log("STRIPE ORDER ID:", session.metadata?.orderMongoId);

    const order = await Order.findOne({
      stripeSessionId: session.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      session.metadata?.orderMongoId !== order._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "Order verification failed.",
      });
    }

    if (session.payment_status === "paid") {
      order.paymentStatus = "Paid";

      order.stripePaymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id || null;

      await order.save();
    }

    return res.status(200).json({
      success: true,
      paymentStatus: order.paymentStatus,
      order: {
        orderId: order.orderId,
        total: order.total,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Verify checkout session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
};