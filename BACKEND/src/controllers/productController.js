
import mongoose from "mongoose";
import Product from "../models/product.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";

// CATEGORY RESOLVER
const resolveCategoryId = async (value) => {
  if (!value) return null;

  if (typeof value === "object") {
    value = value._id || value.id || value.name || "";
  }

  const categoryValue = String(value).trim();

  if (mongoose.Types.ObjectId.isValid(categoryValue)) {
    const category = await Category.findById(categoryValue);
    if (category) return category._id;
  }

  const escapedValue = categoryValue.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const category = await Category.findOne({
    name: { $regex: `^${escapedValue}$`, $options: "i" },
  });

  return category ? category._id : null;
};

// PARSE IMAGE ARRAY
const parseImageArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter(
      (item) => typeof item === "string" && item.trim()
    );
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item) => typeof item === "string" && item.trim()
        );
      }
    } catch {
      return value.trim() ? [value.trim()] : [];
    }
  }

  return [];
};

// PARSE JSON ARRAY FOR SPECIFICATIONS AND VARIANTS
const parseJsonArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const salesData = await Order.aggregate([
      {
        $match: {
          $or: [
            {
              paymentMethod: "COD",
              orderStatus: {
                $in: ["Placed", "Processing", "Shipped", "Delivered"],
              },
            },
            {
              paymentMethod: "Online",
              paymentStatus: "Paid",
              orderStatus: { $ne: "Cancelled" },
            },
          ],
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" },
        },
      },
    ]);

    const salesMap = new Map(
      salesData.map((item) => [
        String(item._id),
        item.totalSold,
      ])
    );

    const products = await Product.find()
      .populate("category")
      .sort({ createdAt: -1 })
      .lean();

    const updatedProducts = products.map((product) => {
      const totalSold = salesMap.get(String(product._id)) || 0;

      return {
        ...product,
        totalSold,
        isBestSeller: totalSold >= 5,
      };
    });

    res.status(200).json({
      success: true,
      products: updatedProducts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      description,
      keyBenefits,
      howToUse,
      ingredients,
      disclaimer,
      specifications,
      variantLabel,
      variants,
      skinType,
      concern,
      formulation,
      quantity,
      countryOfOrigin,
      price,
      category,
      stock,
      discountPercentage,
      isBestSeller,
    } = req.body;

    // HANDLE UPLOADED FILES
    const uploadedFiles = Array.isArray(req.files)
      ? req.files
      : [
          ...(req.files?.images || []),
          ...(req.files?.descriptionImages || []),
        ];

    const galleryFiles = uploadedFiles
      .filter((file) => file.fieldname === "images")
      .map((file) => file.path);

    const detailFiles = uploadedFiles
      .filter((file) => file.fieldname === "descriptionImages")
      .map((file) => file.path);

    const bodyImages = parseImageArray(req.body.images);
    const bodyDescriptionImages = parseImageArray(
      req.body.descriptionImages
    );

    const images = [...galleryFiles, ...bodyImages];

    const descriptionImages = [
      ...detailFiles,
      ...bodyDescriptionImages,
    ];

    // LEGACY SINGLE IMAGE SUPPORT
    const singleImage = req.file?.path || req.body.image || "";
    const image = images[0] || singleImage;

    // VALIDATION
    if (!name?.trim() || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, price and category are required",
      });
    }

    const productPrice = Number(price);
    const discount = Number(discountPercentage ?? 0);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid product price",
      });
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100",
      });
    }

    const categoryId = await resolveCategoryId(category);

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "Selected category was not found.",
      });
    }

    const discountPrice = Number(
      (productPrice - (productPrice * discount) / 100).toFixed(2)
    );

    // CREATE PRODUCT
    const product = await Product.create({
      name: name.trim(),
      brand,
      description,
      keyBenefits: parseImageArray(keyBenefits),
      howToUse,
      ingredients,
      disclaimer: disclaimer || "",

      specifications: parseJsonArray(specifications),
      variantLabel: variantLabel || "Select Option",
      variants: parseJsonArray(variants),

      skinType,
      concern,
      formulation,
      quantity,
      countryOfOrigin,

      price: productPrice,
      discountPercentage: discount,
      discountPrice,

      image,
      images,
      descriptionImages,

      category: categoryId,
      stock: stock ?? 0,

      isBestSeller:
        isBestSeller === true || isBestSeller === "true",
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category");

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: populatedProduct,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    const existingProduct = await Product.findById(req.params.id);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // BOOLEAN CONVERSION
    if (updates.isBestSeller !== undefined) {
      updates.isBestSeller =
        updates.isBestSeller === true ||
        updates.isBestSeller === "true";
    }

    // PRICE AND DISCOUNT
    const newPrice = Number(
      updates.price ?? existingProduct.price
    );

    const discount =
      updates.discountPercentage !== undefined
        ? Number(updates.discountPercentage)
        : Number(existingProduct.discountPercentage || 0);

    if (!Number.isFinite(newPrice) || newPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid product price",
      });
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100",
      });
    }

    updates.price = newPrice;
    updates.discountPercentage = discount;
    updates.discountPrice = Number(
      (newPrice - (newPrice * discount) / 100).toFixed(2)
    );

    // PARSE ARRAY FIELDS
    if (updates.keyBenefits !== undefined) {
      updates.keyBenefits = parseImageArray(updates.keyBenefits);
    }

    if (updates.specifications !== undefined) {
      updates.specifications = parseJsonArray(
        updates.specifications
      );
    }

    if (updates.variants !== undefined) {
      updates.variants = parseJsonArray(updates.variants);
    }

    // HANDLE UPLOADED FILES
    const uploadedFiles = Array.isArray(req.files)
      ? req.files
      : [
          ...(req.files?.images || []),
          ...(req.files?.descriptionImages || []),
        ];

    const galleryFiles = uploadedFiles
      .filter((file) => file.fieldname === "images")
      .map((file) => file.path);

    const detailFiles = uploadedFiles
      .filter((file) => file.fieldname === "descriptionImages")
      .map((file) => file.path);

    // UPDATE PRODUCT GALLERY
    if (
      galleryFiles.length > 0 ||
      updates.images !== undefined
    ) {
      const bodyImages = parseImageArray(updates.images);

      updates.images = [...galleryFiles, ...bodyImages];

      if (updates.images.length > 0) {
        updates.image = updates.images[0];
      }
    }

    // UPDATE DESCRIPTION IMAGES
    if (
      detailFiles.length > 0 ||
      updates.descriptionImages !== undefined
    ) {
      const bodyDescriptionImages = parseImageArray(
        updates.descriptionImages
      );

      updates.descriptionImages = [
        ...detailFiles,
        ...bodyDescriptionImages,
      ];
    }

    // LEGACY SINGLE IMAGE SUPPORT
    if (req.file) {
      updates.image = req.file.path;
    } else if (
      updates.image !== undefined &&
      typeof updates.image === "string"
    ) {
      updates.image = updates.image;
    }

    // IF GALLERY IS CLEARED
    if (
      updates.images !== undefined &&
      updates.images.length === 0 &&
      updates.image === undefined
    ) {
      updates.image = "";
    }

    // CATEGORY UPDATE
    if (updates.category !== undefined) {
      const categoryId = await resolveCategoryId(updates.category);

      if (!categoryId) {
        return res.status(400).json({
          success: false,
          message: "Selected category was not found.",
        });
      }

      updates.category = categoryId;
    }

    // UPDATE PRODUCT
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate("category");

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
