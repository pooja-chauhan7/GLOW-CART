
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/product.js";

const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      userId: req.user.id,
    }).populate("products");

    return res.status(200).json({
      success: true,
      wishlist: wishlist?.products || [],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist",
    });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required",
      });
    }

    const productExists = await Product.exists({ _id: productId });

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { products: productId } },
      { returnDocument: "after", upsert: true, runValidators: true }
    ).populate("products");

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      wishlist: wishlist.products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product to wishlist",
    });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { products: productId } },
      { returnDocument: "after" }
    ).populate("products");

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      wishlist: wishlist?.products || [],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove product from wishlist",
    });
  }
};

const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { products: [] } },
      { returnDocument: "after", upsert: true }
    ).populate("products");

    return res.status(200).json({
      success: true,
      message: "Wishlist cleared",
      wishlist: wishlist.products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to clear wishlist",
    });
  }
};

const syncWishlist = async (req, res) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds)) {
      return res.status(400).json({
        success: false,
        message: "productIds must be an array",
      });
    }

    const validIds = [
      ...new Set(
        productIds.filter((id) => mongoose.isValidObjectId(id)).map(String)
      ),
    ];

    const existingProducts = await Product.find({
      _id: { $in: validIds },
    }).select("_id");

    const existingIds = existingProducts.map((product) =>
      product._id.toString()
    );

    const wishlist = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { products: { $each: existingIds } } },
      { returnDocument: "after", upsert: true, runValidators: true }
    ).populate("products");

    return res.status(200).json({
      success: true,
      message: "Guest wishlist synced successfully",
      wishlist: wishlist.products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to sync wishlist",
    });
  }
};

export {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  syncWishlist,
};

