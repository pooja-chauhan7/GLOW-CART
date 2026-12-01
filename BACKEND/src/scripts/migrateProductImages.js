
import "dotenv/config";
import mongoose from "mongoose";
import crypto from "crypto";

import Product from "../models/product.js";
import cloudinary from "../config/cloudinary.js";

// Only migrate images from this trusted Nykaa host
const ALLOWED_HOST = "images-static.nykaa.com";

const uploadToCloudinary = (buffer, folder, publicId) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          public_id: publicId,
          resource_type: "image",
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      )
      .end(buffer);
  });
};

const migratedCache = new Map();

const migrateImage = async (imageUrl, folder) => {
  if (!imageUrl || typeof imageUrl !== "string") {
    return imageUrl;
  }

  // Already hosted on Cloudinary
  if (imageUrl.includes("res.cloudinary.com")) {
    return imageUrl;
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(imageUrl);
  } catch {
    console.log("Invalid URL:", imageUrl);
    return imageUrl;
  }

  // Do not fetch arbitrary external URLs
  if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.hostname !== ALLOWED_HOST
  ) {
    return imageUrl;
  }

  // Avoid uploading the same URL repeatedly
  if (migratedCache.has(imageUrl)) {
    return migratedCache.get(imageUrl);
  }

  const migrationPromise = (async () => {
    try {
      const response = await fetch(imageUrl, {
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        throw new Error(`Image fetch failed: ${response.status}`);
      }

      const contentType = response.headers
        .get("content-type")
        ?.split(";")[0];

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
      ];

      if (!allowedTypes.includes(contentType)) {
        throw new Error(`Unsupported image type: ${contentType}`);
      }

      const contentLength = Number(
        response.headers.get("content-length") || 0
      );

      if (contentLength > 15 * 1024 * 1024) {
        throw new Error("Image exceeds 15 MB limit");
      }

      const buffer = Buffer.from(await response.arrayBuffer());

      if (buffer.length > 15 * 1024 * 1024) {
        throw new Error("Image exceeds 15 MB limit");
      }

      const publicId = crypto
        .createHash("sha256")
        .update(imageUrl)
        .digest("hex");

      const cloudinaryUrl = await uploadToCloudinary(
        buffer,
        folder,
        publicId
      );

      console.log("Migrated:", imageUrl);

      return cloudinaryUrl;
    } catch (error) {
      console.log("Migration failed:", imageUrl, error.message);
      return imageUrl;
    }
  })();

  migratedCache.set(imageUrl, migrationPromise);

  return migrationPromise;
};

const migrateProduct = async (product) => {
  let changed = false;

  // MAIN IMAGE
  const newImage = await migrateImage(
    product.image,
    "glow-cart/products"
  );

  if (newImage !== product.image) {
    product.image = newImage;
    changed = true;
  }

  // PRODUCT GALLERY
  const newImages = await Promise.all(
    (product.images || []).map((url) =>
      migrateImage(url, "glow-cart/products")
    )
  );

  if (
    JSON.stringify(newImages) !== JSON.stringify(product.images)
  ) {
    product.images = newImages;
    changed = true;
  }

  // DESCRIPTION IMAGES
  const newDescriptionImages = await Promise.all(
    (product.descriptionImages || []).map((url) =>
      migrateImage(url, "glow-cart/product-details")
    )
  );

  if (
    JSON.stringify(newDescriptionImages) !==
    JSON.stringify(product.descriptionImages)
  ) {
    product.descriptionImages = newDescriptionImages;
    changed = true;
  }

  // VARIANT IMAGES
  for (const variant of product.variants || []) {
    const newVariantImage = await migrateImage(
      variant.image,
      "glow-cart/products/variants"
    );

    if (newVariantImage !== variant.image) {
      variant.image = newVariantImage;
      changed = true;
    }

    const newVariantImages = await Promise.all(
      (variant.images || []).map((url) =>
        migrateImage(url, "glow-cart/products/variants")
      )
    );

    if (
      JSON.stringify(newVariantImages) !==
      JSON.stringify(variant.images)
    ) {
      variant.images = newVariantImages;
      changed = true;
    }
  }

  if (changed) {
    product.markModified("variants");
    await product.save();
    console.log("Product updated:", product.name);
  }

  return changed;
};

const runMigration = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");
    console.log("Starting product image migration...\n");

    const products = await Product.find();

    let updatedCount = 0;

    for (const product of products) {
      const updated = await migrateProduct(product);

      if (updated) updatedCount++;
    }

    console.log("\nMigration completed!");
    console.log("Total products:", products.length);
    console.log("Updated products:", updatedCount);
    console.log("Unique image URLs processed:", migratedCache.size);
  } catch (error) {
    console.error("Migration error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  }
};

runMigration();
