
import express from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

const productImageUpload = upload.fields([
  { name: "images", maxCount: 5 },
  { name: "descriptionImages", maxCount: 10 },
  { name: "image", maxCount: 1 },
]);

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", productImageUpload, createProduct);
router.put("/:id", productImageUpload, updateProduct);

router.delete("/:id", deleteProduct);

export default router;
