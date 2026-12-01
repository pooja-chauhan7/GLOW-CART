
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
        image: {
          type: String,
          default: "",
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],

    // COMBO ITEMS
    comboItems: [
      {
        combo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Combo",
          default: null,
        },

        comboName: {
          type: String,
          required: true,
        },

        offerType: {
          type: String,
          required: true,
        },

        products: [
          {
            product: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Product",
              default: null,
            },

            name: {
              type: String,
              required: true,
            },

            image: {
              type: String,
              default: "",
            },

            quantity: {
              type: Number,
              required: true,
              min: 1,
            },

            originalPrice: {
              type: Number,
              required: true,
              min: 0,
            },

            sellingPrice: {
              type: Number,
              required: true,
              min: 0,
            },
          },
        ],

        originalTotal: {
          type: Number,
          required: true,
          min: 0,
        },

        discountPercentage: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },

        discountAmount: {
          type: Number,
          default: 0,
          min: 0,
        },

        finalPrice: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    address: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
      },
      addressLine: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "Online"],
      default: "COD",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },

    stripeSessionId: {
      type: String,
      default: null,
    },

    stripePaymentIntentId: {
      type: String,
      default: null,
    },

    orderStatus: {
      type: String,
      enum: [
        "Placed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Return Requested",
        "Returned",
      ],
      default: "Placed",
    },

    statusHistory: [
      {
        status: {
          type: String,
          enum: [
            "Placed",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled",
            "Return Requested",
            "Returned",
          ],
          required: true,
        },
        note: {
          type: String,
          default: "",
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    cancellationReason: {
      type: String,
      default: "",
    },

    returnReason: {
      type: String,
      default: "",
    },

    stockDeducted: {
      type: Boolean,
      default: false,
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    discountType: {
      type: String,
      enum: ["WELCOME", "COUPON", "NONE"],
      default: "NONE",
    },

    couponCode: {
      type: String,
      default: "",
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Order =
  mongoose.models.Order ||
  mongoose.model("Order", orderSchema);

export default Order;
