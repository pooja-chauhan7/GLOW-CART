
import mongoose from "mongoose";
import Coupon from "../models/Coupon.js";
// Convert expiry date into the end of that calendar day (India time)
const getExpiryEndDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  // 11:59:59 PM IST = 6:29:59 PM UTC
  return new Date(
    Date.UTC(year, month, day, 18, 29, 59, 999)
  );
};

// Check whether coupon has expired
const isCouponExpired = (expiryDate) => {
  const expiryEnd = getExpiryEndDate(expiryDate);

  return !expiryEnd || Date.now() > expiryEnd.getTime();
};
// VALIDATE COUPON - PUBLIC CHECKOUT API
export const validateCoupon = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    if (!code?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a coupon code",
      });
    }

    const orderAmount = Number(subtotal);

    if (!Number.isFinite(orderAmount) || orderAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code",
      });
    }

    if (!coupon.isActive) {
      return res.status(400).json({
        success: false,
        message: "This coupon is inactive",
      });
    }

   if (isCouponExpired(coupon.expiryDate)) {
  return res.status(400).json({
    success: false,
    message: "This coupon has expired",
  });
}

    if (
      coupon.usageLimit > 0 &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit reached",
      });
    }

    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minOrderAmount}`,
      });
    }

    let discountAmount = 0;

    if (coupon.discountType === "percentage") {
      discountAmount =
        (orderAmount * coupon.discountValue) / 100;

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
      Math.min(discountAmount, orderAmount).toFixed(2)
    );

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
    });
  } catch (error) {
    console.error("Validate coupon error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to validate coupon",
    });
  }
};

// GET ALL COUPONS
export const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch coupons",
      error: error.message,
    });
  }
};

// GET SINGLE COUPON
export const getCouponById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    res.status(200).json({
      success: true,
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE COUPON
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiryDate,
      usageLimit,
      isActive,
    } = req.body;

    if (
      !code?.trim() ||
      !discountType ||
      discountValue === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Code, discount type, discount value and expiry date are required",
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingCoupon = await Coupon.findOne({
      code: normalizedCode,
    });

    if (existingCoupon) {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }

    const value = Number(discountValue);
    const minimum = Number(minOrderAmount ?? 0);
    const maximum = Number(maxDiscount ?? 0);
    const limit = Number(usageLimit ?? 0);
  const expiry = getExpiryEndDate(expiryDate);

    if (!["percentage", "fixed"].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type",
      });
    }

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (discountType === "percentage" && value > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid discount value",
      });
    }

    if (
      !Number.isFinite(minimum) ||
      minimum < 0 ||
      !Number.isFinite(maximum) ||
      maximum < 0 ||
      !Number.isInteger(limit) ||
      limit < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid coupon limits",
      });
    }

   if (!expiry || expiry.getTime() <= Date.now()) {
  return res.status(400).json({
    success: false,
    message: "Expiry date must be in the future",
  });
}

    const coupon = await Coupon.create({
      code: normalizedCode,
      discountType,
      discountValue: value,
      minOrderAmount: minimum,
      maxDiscount: maximum,
      expiryDate: expiry,
      usageLimit: limit,
      isActive: isActive ?? true,
    });

    res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE COUPON
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID",
      });
    }

    const coupon = await Coupon.findById(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    const allowedFields = [
      "code",
      "discountType",
      "discountValue",
      "minOrderAmount",
      "maxDiscount",
      "expiryDate",
      "usageLimit",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.code !== undefined) {
      if (typeof updates.code !== "string" || !updates.code.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid coupon code",
        });
      }

      updates.code = updates.code.trim().toUpperCase();

      const duplicate = await Coupon.findOne({
        code: updates.code,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Coupon code already exists",
        });
      }
    }

    const discountType = updates.discountType ?? coupon.discountType;
    const discountValue = Number(
      updates.discountValue ?? coupon.discountValue
    );

    if (
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === "percentage" && discountValue > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type or value",
      });
    }

  if (updates.expiryDate !== undefined) {
  const expiry = getExpiryEndDate(updates.expiryDate);

  if (!expiry || expiry.getTime() <= Date.now()) {
    return res.status(400).json({
      success: false,
      message: "Expiry date must be in the future",
    });
  }

  updates.expiryDate = expiry;
}

    for (const field of ["minOrderAmount", "maxDiscount"]) {
      if (updates[field] !== undefined) {
        const value = Number(updates[field]);

        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}`,
          });
        }

        updates[field] = value;
      }
    }

    if (updates.usageLimit !== undefined) {
      const limit = Number(updates.usageLimit);

      if (!Number.isInteger(limit) || limit < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid usage limit",
        });
      }

      if (limit > 0 && limit < coupon.usedCount) {
        return res.status(400).json({
          success: false,
          message: "Usage limit cannot be less than coupons already used",
        });
      }

      updates.usageLimit = limit;
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      coupon: updatedCoupon,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE COUPON
export const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete coupon",
    });
  }
};
