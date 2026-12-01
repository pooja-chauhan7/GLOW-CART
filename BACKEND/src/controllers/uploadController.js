
import cloudinary from "../config/cloudinary.js";

export const uploadImage = (req, res) => {
  if (!req.file)
    return res.status(400).json({ success: false, message: "Please select an image" });

  res.json({
    success: true,
    imageUrl: req.file.path,
    publicId: req.file.filename,
  });
};

export const getCloudinaryImages = async (req, res) => {
  try {
    const { resources } = await cloudinary.api.resources({
      type: "upload",
      prefix: "glow-cart/assets/",
      max_results: 100,
    });

    res.json({
      success: true,
      images: resources.map(({ public_id, secure_url }) => ({
        id: public_id,
        url: secure_url,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
