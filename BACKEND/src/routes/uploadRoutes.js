import express from "express";
import upload from "../middlewares/upload.js";
import {
  uploadImage,
  getCloudinaryImages,
} from "../controllers/uploadController.js";

const router = express.Router();

router.post("/", upload.single("image"), uploadImage);
router.get("/", getCloudinaryImages);

export default router;