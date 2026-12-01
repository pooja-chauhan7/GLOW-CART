
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const CATEGORY_API_URL = `${API_URL}/categories`;
const UPLOAD_API_URL = `${API_URL}/upload`;

function AddCategory() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    isActive: true,
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  // Image Preview
  useEffect(() => {
    if (!imageFile) {
      setPreview(form.image);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile, form.image]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle Image Selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setForm((prev) => ({
      ...prev,
      image: "",
    }));
  };

  // Remove Selected Image
  const handleRemoveImage = () => {
    setImageFile(null);
    setForm((prev) => ({
      ...prev,
      image: "",
    }));

    const input = document.getElementById("imageFile");

    if (input) {
      input.value = "";
    }
  };

  // Upload Image and Save Category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!imageFile) {
      toast.error("Please select a category image");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      // Step 1: Upload Image to Cloudinary
      const imageData = new FormData();
      imageData.append("image", imageFile);

      const uploadResponse = await fetch(UPLOAD_API_URL, {
        method: "POST",
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
        body: imageData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.message || "Image upload failed"
        );
      }

      const imageUrl = uploadResult.imageUrl;

      if (!imageUrl) {
        throw new Error("Cloudinary image URL not received");
      }

      // Step 2: Save Category
      const response = await fetch(CATEGORY_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          image: imageUrl,
          isActive: form.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to add category"
        );
      }

      toast.success("Category added successfully!");

      navigate("/admin/admincategory/category");

    } catch (error) {
      console.error("Add category error:", error);
      toast.error(error.message || "Something went wrong");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">

      <div className="mx-auto max-w-3xl">

        {/* Back Button */}
        <button
          type="button"
          onClick={() =>
            navigate("/admin/admincategory/category")
          }
          className="mb-6 font-medium text-pink-600 hover:text-pink-700"
        >
          ← Back to Categories
        </button>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* Header */}
          <div className="border-b border-gray-100 px-6 py-6 md:px-8">

            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-pink-600">
              Category Management
            </p>

            <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
              Add New Category
            </h1>

            <p className="mt-2 text-gray-500">
              Create a category for your Glow Cart store.
            </p>

          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-6 md:p-8"
          >

            {/* Category Name */}
            <div>

              <label className="mb-2 block font-semibold text-gray-700">
                Category Name
                <span className="text-red-500"> *</span>
              </label>

              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Skincare"
                required
                maxLength={100}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100"
              />

            </div>

            {/* Description */}
            <div>

              <label className="mb-2 block font-semibold text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a short description..."
                rows={4}
                maxLength={500}
                className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100"
              />

            </div>

            {/* Category Image Upload */}
            <div>

              <label className="mb-3 block font-semibold text-gray-700">
                Category Image
                <span className="text-red-500"> *</span>
              </label>

              <div className="rounded-xl border-2 border-dashed border-pink-300 bg-pink-50/50 p-6">

                <div className="flex flex-col items-center text-center">

                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-pink-100 text-3xl text-pink-600">
                    ↑
                  </div>

                  <p className="font-semibold text-gray-800">
                    Upload Category Image
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Choose an image from your device
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    PNG, JPG, JPEG or WEBP (Maximum 5MB)
                  </p>

                  {/* Visible File Input */}
                  <input
                    id="imageFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="mt-5 block w-full max-w-xs text-sm text-gray-600
                    file:mr-4 file:rounded-lg file:border-0
                    file:bg-pink-600 file:px-5 file:py-2.5
                    file:font-semibold file:text-white
                    hover:file:bg-pink-700"
                  />

                </div>

                {/* Selected Image Preview */}
                {imageFile && preview && (

                  <div className="mt-6 flex flex-col items-center">

                    <p className="mb-3 text-sm font-semibold text-green-700">
                      Image Selected Successfully
                    </p>

                    <img
                      src={preview}
                      alt="Category Preview"
                      className="h-36 w-36 rounded-xl border border-gray-200 bg-white object-cover shadow-sm"
                    />

                    <p className="mt-2 max-w-full truncate text-sm text-gray-500">
                      {imageFile.name}
                    </p>

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="mt-3 text-sm font-semibold text-red-500 hover:text-red-700"
                    >
                      Remove Image
                    </button>

                  </div>

                )}

              </div>

            </div>

            {/* Active Status */}
            <div className="rounded-xl bg-gray-50 p-4">

              <label className="flex cursor-pointer items-center justify-between gap-4">

                <div>

                  <p className="font-semibold text-gray-800">
                    Active Category
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Make this category available in your store.
                  </p>

                </div>

                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="h-5 w-5 accent-pink-600"
                />

              </label>

            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6">

              <button
                type="button"
                onClick={() =>
                  navigate("/admin/admincategory/category")
                }
                disabled={loading}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Uploading & Saving..."
                  : "Save Category"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default AddCategory;
