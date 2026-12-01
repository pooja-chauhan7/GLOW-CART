
import mongoose from "mongoose";

// PRODUCT VARIANT SCHEMA
const variantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  code: {
    type: String,
    default: "",
    trim: true,
  },

  image: {
    type: String,
    default: "",
  },

  images: {
    type: [String],
    default: [],
  },

  price: {
    type: Number,
    default: null,
    min: 0,
  },

  stock: {
    type: Number,
    default: 0,
    min: 0,
  },

  sku: {
    type: String,
    default: "",
    trim: true,
  },

  isActive: {
    type: Boolean,
    default: true,
  },
});

// PRODUCT SPECIFICATION SCHEMA
const specificationSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },

    value: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: true }
);

// MAIN PRODUCT SCHEMA
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    brand: {
      type: String,
      default: "",
      trim: true,
    },

    keyBenefits: {
      type: [String],
      default: [],
    },

    howToUse: {
      type: String,
      default: "",
    },

    ingredients: {
      type: String,
      default: "",
    },

    disclaimer: {
      type: String,
      default: "",
    },

    specifications: {
      type: [specificationSchema],
      default: [],
    },

    skinType: {
      type: String,
      default: "",
    },

    concern: {
      type: String,
      default: "",
    },

    formulation: {
      type: String,
      default: "",
    },

    quantity: {
      type: String,
      default: "",
    },

    countryOfOrigin: {
      type: String,
      default: "",
    },

    price: {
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

    discountPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    // MAIN PRODUCT IMAGE
    image: {
      type: String,
      default: "",
    },

    // PRODUCT GALLERY
    images: {
      type: [String],
      default: [],
    },

    // DESCRIPTION IMAGES
    descriptionImages: {
      type: [String],
      default: [],
    },

    // VARIANT SETTINGS
    variantLabel: {
      type: String,
      default: "Select Option",
    },

    variants: {
      type: [variantSchema],
      default: [],
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    isBestSeller: {
      type: Boolean,
      default: false,
    },

    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// AUTOMATIC DISCOUNT PRICE
productSchema.pre("save", function () {
  if (this.discountPercentage > 0) {
    this.discountPrice = Number(
      (
        this.price -
        (this.price * this.discountPercentage) / 100
      ).toFixed(2)
    );
  } else {
    this.discountPrice = this.price;
  }
});

const Product =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);

export default Product;
