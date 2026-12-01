
import mongoose from "mongoose";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Product from "../models/product.js";

// ==========================================
// CUSTOMER: CREATE PRODUCT REVIEW
// ==========================================
export const createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (
      typeof comment !== "string" ||
      comment.trim().length < 5 ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Review must be between 5 and 1000 characters",
      });
    }

    // Check product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check delivered order
    const deliveredOrder = await Order.findOne({
      user: userId,
      orderStatus: "Delivered",
      "items.product": productId,
    }).sort({ updatedAt: -1 });

    if (!deliveredOrder) {
      return res.status(403).json({
        success: false,
        message: "You can review this product only after it is delivered.",
      });
    }

    // Check duplicate review
    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    const review = await Review.create({
      user: userId,
      product: productId,
      order: deliveredOrder._id,
      rating: numericRating,
      comment: comment.trim(),
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully and is awaiting approval.",
      review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review",
    });
  }
};

// ==========================================
// PUBLIC: GET APPROVED PRODUCT REVIEWS
// ==========================================
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const reviews = await Review.find({
      product: productId,
      status: "approved",
    })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce(
                (total, review) => total + review.rating,
                0
              ) / totalReviews
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ==========================================
// CUSTOMER: GET OWN PRODUCT REVIEW
// ==========================================
export const getMyProductReview = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const review = await Review.findOne({
      user: req.user.id,
      product: productId,
    }).populate("product", "name");

    return res.status(200).json({
      success: true,
      hasReviewed: Boolean(review),
      review,
    });
  } catch (error) {
    console.error("Get my review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check your review",
    });
  }
};

// ==========================================
// CUSTOMER: UPDATE OWN PRODUCT REVIEW
// ==========================================
export const updateMyReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (
      typeof comment !== "string" ||
      comment.trim().length < 5 ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Review must be between 5 and 1000 characters",
      });
    }

    // Only the review owner can edit their review
    const review = await Review.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      {
        $set: {
          rating: numericRating,
          comment: comment.trim(),
          status: "pending",
          adminReply: "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized to edit it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review updated successfully. Awaiting admin approval.",
      review,
    });
  } catch (error) {
    console.error("Update my review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review",
    });
  }
};

// ==========================================
// ADMIN: GET ALL REVIEWS
// ==========================================
export const getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;

    const approved = reviews.filter(
      (review) => review.status === "approved"
    ).length;

    const pending = reviews.filter(
      (review) => review.status === "pending"
    ).length;

    const rejected = reviews.filter(
      (review) => review.status === "rejected"
    ).length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce(
                (sum, review) => sum + review.rating,
                0
              ) / totalReviews
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      totalReviews,
      approved,
      pending,
      rejected,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error("Admin reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ==========================================
// ADMIN: APPROVE OR REJECT REVIEW
// ==========================================
export const updateReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review status",
      });
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Review ${status} successfully`,
      review,
    });
  } catch (error) {
    console.error("Update review status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update review status",
    });
  }
};

// ==========================================
// ADMIN: REPLY TO REVIEW
// ==========================================
export const replyToReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminReply } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    if (
      typeof adminReply !== "string" ||
      !adminReply.trim() ||
      adminReply.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Reply must be between 1 and 1000 characters",
      });
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { adminReply: adminReply.trim() },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reply saved successfully",
      review,
    });
  } catch (error) {
    console.error("Reply to review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save reply",
    });
  }
};

// ==========================================
// ADMIN: DELETE REVIEW
// ==========================================
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
    });
  }
};
