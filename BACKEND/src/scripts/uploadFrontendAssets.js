import "dotenv/config";
import fs from "fs";
import path from "path";
import cloudinary from "../config/cloudinary.js";

const assetsDir = path.resolve(
  process.cwd(),
  "../FRONTEND/src/assets"
);

const outputPath = path.resolve(
  assetsDir,
  "cloudinaryAssets.js"
);

const allowedExtensions = [
  ".avif",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".svg",
];

const uploadAssets = async () => {
  try {
    const files = await fs.promises.readdir(assetsDir);

    const imageFiles = files.filter((file) =>
      allowedExtensions.includes(path.extname(file).toLowerCase())
    );

    const assetMap = {};

    console.log("Total assets:", imageFiles.length);

    for (const file of imageFiles) {
      const filePath = path.join(assetsDir, file);

      try {
        const result = await cloudinary.uploader.upload(filePath, {
          folder: "glow-cart/assets",
          resource_type: "image",
          use_filename: true,
          unique_filename: true,
        });

        assetMap[file] = result.secure_url;

        console.log("Uploaded:", file);
      } catch (error) {
        console.log("Failed:", file, error.message);
      }
    }

    const fileContent = `const cloudinaryAssets = ${JSON.stringify(
      assetMap,
      null,
      2
    )};

export default cloudinaryAssets;
`;

    await fs.promises.writeFile(outputPath, fileContent);

    console.log("Cloudinary mapping file created successfully!");
    console.log("Uploaded assets:", Object.keys(assetMap).length);
  } catch (error) {
    console.error("Upload error:", error.message);
  }
};

uploadAssets();