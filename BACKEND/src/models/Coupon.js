import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      required: true,
    },

    discountValue: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator: function (value) {
          return this.discountType !== "percentage" || value <= 100;
        },
        message: "Percentage discount cannot exceed 100%",
      },
    },

    minOrderAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    usageLimit: {
      type: Number,
      default: 0,
      min: 0,
    },

    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Automatically calculate expiry status
couponSchema.virtual("isExpired").get(function () {
  if (!this.expiryDate) return true;

  const date = new Date(this.expiryDate);

  const expiryEnd = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      18,
      29,
      59,
      999
    )
  );

  return Date.now() > expiryEnd.getTime();
});

// Actual usable status
couponSchema.virtual("status").get(function () {
  if (!this.isActive) return "Inactive";
  if (this.isExpired) return "Expired";

  if (this.usageLimit > 0 && this.usedCount >= this.usageLimit) {
    return "Limit Reached";
  }

  return "Active";
});

const Coupon =
  mongoose.models.Coupon ||
  mongoose.model("Coupon", couponSchema);

export default Coupon;