
import mongoose from "mongoose";
import Combo from "../models/Combo.js";
import Product from "../models/product.js";

// GET ALL ACTIVE COMBOS (Customer)
export const getActiveCombos = async (req, res) => {
  try {
    const currentDate = new Date();

    const combos = await Combo.find({
      isActive: true,
      $and: [
        {
          $or: [
            { startDate: null },
            { startDate: { $lte: currentDate } },
          ],
        },
        {
          $or: [
            { endDate: null },
            { endDate: { $gte: currentDate } },
          ],
        },
      ],
    })
      .populate({
        path: "products.product",
        select: "name price discountPrice discountPercentage image images stock",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: combos.length,
      combos,
    });
  } catch (error) {
    console.error("Get active combos error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch combos.",
    });
  }
};

// GET ALL COMBOS (Admin)
export const getAllCombos = async (req, res) => {
  try {
    const combos = await Combo.find()
      .populate({
        path: "products.product",
        select: "name price discountPrice discountPercentage image stock",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: combos.length,
      combos,
    });
  } catch (error) {
    console.error("Get all combos error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch combos.",
    });
  }
};

// GET SINGLE COMBO
export const getComboById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid combo ID.",
      });
    }

    const combo = await Combo.findById(id).populate({
      path: "products.product",
      select: "name price discountPrice discountPercentage image images stock",
    });

    if (!combo) {
      return res.status(404).json({
        success: false,
        message: "Combo not found.",
      });
    }

    res.status(200).json({
      success: true,
      combo,
    });
  } catch (error) {
    console.error("Get combo error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch combo.",
    });
  }
};

// CREATE COMBO (Admin)
export const createCombo = async (req, res) => {
  try {
    const {
      name,
      description,
      image,
      offerType,
      selectionMode,
      products,
      minSelection,
      maxSelection,
      discountPercentage,
      buyQuantity,
      freeQuantity,
      startDate,
      endDate,
      isActive,
    } = req.body;

    if (!name || !offerType || !selectionMode) {
      return res.status(400).json({
        success: false,
        message: "Name, offer type and selection mode are required.",
      });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one product.",
      });
    }

    const productIds = products.map((item) =>
      String(item.product || "")
    );

    if (
      productIds.some((id) => !mongoose.Types.ObjectId.isValid(id)) ||
      new Set(productIds).size !== productIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate products found.",
      });
    }

    const existingProducts = await Product.find({
      _id: { $in: productIds },
    }).select("_id");

    if (existingProducts.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected products do not exist.",
      });
    }

    const combo = await Combo.create({
      name,
      description,
      image,
      offerType,
      selectionMode,
      products,
      minSelection,
      maxSelection,
      discountPercentage,
      buyQuantity,
      freeQuantity,
      startDate: startDate || null,
      endDate: endDate || null,
      isActive,
    });

    const populatedCombo = await Combo.findById(combo._id).populate({
      path: "products.product",
      select: "name price discountPrice discountPercentage image stock",
    });

    res.status(201).json({
      success: true,
      message: "Combo created successfully.",
      combo: populatedCombo,
    });
  } catch (error) {
    console.error("Create combo error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Failed to create combo.",
    });
  }
};

// UPDATE COMBO (Admin)
export const updateCombo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid combo ID.",
      });
    }

    const existingCombo = await Combo.findById(id);

    if (!existingCombo) {
      return res.status(404).json({
        success: false,
        message: "Combo not found.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "image",
      "offerType",
      "selectionMode",
      "products",
      "minSelection",
      "maxSelection",
      "discountPercentage",
      "buyQuantity",
      "freeQuantity",
      "startDate",
      "endDate",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.products !== undefined) {
      if (
        !Array.isArray(updates.products) ||
        updates.products.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "At least one product is required.",
        });
      }

      const productIds = updates.products.map((item) =>
        String(item.product || "")
      );

      if (
        productIds.some((productId) =>
          !mongoose.Types.ObjectId.isValid(productId)
        ) ||
        new Set(productIds).size !== productIds.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid or duplicate products found.",
        });
      }

      const existingProducts = await Product.find({
        _id: { $in: productIds },
      }).select("_id");

      if (existingProducts.length !== productIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more selected products do not exist.",
        });
      }
    }

    if (updates.startDate === "") updates.startDate = null;
    if (updates.endDate === "") updates.endDate = null;

    Object.assign(existingCombo, updates);

    await existingCombo.save();

    const populatedCombo = await Combo.findById(id).populate({
      path: "products.product",
      select: "name price discountPrice discountPercentage image stock",
    });

    res.status(200).json({
      success: true,
      message: "Combo updated successfully.",
      combo: populatedCombo,
    });
  } catch (error) {
    console.error("Update combo error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Failed to update combo.",
    });
  }
};

// DELETE COMBO (Admin)
export const deleteCombo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid combo ID.",
      });
    }

    const combo = await Combo.findByIdAndDelete(id);

    if (!combo) {
      return res.status(404).json({
        success: false,
        message: "Combo not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Combo deleted successfully.",
    });
  } catch (error) {
    console.error("Delete combo error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete combo.",
    });
  }
};
