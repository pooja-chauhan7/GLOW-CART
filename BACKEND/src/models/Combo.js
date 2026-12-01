
import mongoose from "mongoose";

const comboProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Admin-defined quantity for predefined combos
    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },

    // Maximum quantity customer can select
    maxQuantity: {
      type: Number,
      default: 5,
      min: 1,
      max: 100,
    },
  },
  { _id: false }
);

const comboSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },

    // Four supported combo types
    offerType: {
      type: String,
      enum: [
        "fixed_price",
        "percentage_discount",
        "buy_x_get_y_free",
        "mix_match",
      ],
      required: true,
    },

    // Who selects the products?
    selectionMode: {
      type: String,
      enum: ["admin", "customer"],
      default: "admin",
      required: true,
    },

    // Admin-selected products OR customer-eligible products
    products: {
      type: [comboProductSchema],
      required: true,
      validate: {
        validator: (products) =>
          Array.isArray(products) && products.length > 0,
        message: "At least one product is required.",
      },
    },

    // Customer selection limits
    minSelection: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },

    maxSelection: {
      type: Number,
      default: 5,
      min: 1,
      max: 100,
    },

    // Admin-defined discount percentage
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Buy X Get Y Free settings
    buyQuantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },

    freeQuantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validate product selection and combo configuration
comboSchema.pre("validate", function () {
  const productIds = this.products.map((item) =>
    String(item.product)
  );
  

  if (new Set(productIds).size !== productIds.length) {
    this.invalidate(
      "products",
      "Duplicate products are not allowed in a combo."
    );
  }

  if (this.selectionMode === "customer") {
    if (this.minSelection > this.maxSelection) {
      this.invalidate(
        "maxSelection",
        "Maximum selection must be greater than or equal to minimum selection."
      );
    }

    const availableQuantity = this.products.reduce(
      (sum, item) => sum + Number(item.maxQuantity || 0),
      0
    );

    if (this.maxSelection > availableQuantity) {
      this.invalidate(
        "maxSelection",
        "Maximum selection cannot exceed the total eligible product quantity."
      );
    }
  }

  if (
    this.startDate &&
    this.endDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate(
      "endDate",
      "End date must be after the start date."
    );
  }

  if (this.offerType === "buy_x_get_y_free") {
    if (!this.buyQuantity || !this.freeQuantity) {
      this.invalidate(
        "freeQuantity",
        "Buy quantity and free quantity are required."
      );
    }
  }
});

const Combo = mongoose.model("Combo", comboSchema);

export default Combo;
