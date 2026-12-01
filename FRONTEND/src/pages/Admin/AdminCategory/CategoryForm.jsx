
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const UPLOAD_API_URL = `${import.meta.env.VITE_API_URL}/api/upload`;

function CategoryForm({ editingCategory, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    isActive: true,
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  

  useEffect(() => {
    if (!imageFile) {
      setPreview(form.image);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile, form.image]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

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
    setForm((prev) => ({ ...prev, image: "" }));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setForm((prev) => ({ ...prev, image: "" }));

    const input = document.getElementById("categoryImageFile");
    if (input) input.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!imageFile && !form.image) {
      toast.error("Please select a category image");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      let image = form.image;

      if (imageFile) {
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

        if (!uploadResponse.ok || !uploadResult.imageUrl) {
          throw new Error(uploadResult.message || "Image upload failed");
        }

        image = uploadResult.imageUrl;
      }

      await onSave({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        image,
      });

    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-6 py-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-pink-600">
          Category Management
        </p>

        <h2 className="text-2xl font-bold text-gray-800">
          {editingCategory ? "Edit Category" : "Add New Category"}
        </h2>

        <p className="mt-2 text-gray-500">
          Manage a category for your Glow Cart store.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-6">
        <div>
          <label className="mb-2 block font-semibold text-gray-700">
            Category Name *
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Skincare"
            required
            maxLength={100}
            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-pink-500"
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold text-gray-700">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            placeholder="Write a short description..."
            className="w-full rounded-xl border px-4 py-3 outline-none focus:border-pink-500"
          />
        </div>

        <div>
          <label className="mb-3 block font-semibold text-gray-700">
            Category Image *
          </label>

          <div className="rounded-xl border-2 border-dashed border-pink-300 bg-pink-50/50 p-6 text-center">
            <p className="font-semibold text-gray-800">
              Upload Category Image
            </p>

            <p className="mt-2 text-sm text-gray-500">
              PNG, JPG, JPEG or WEBP (Maximum 5MB)
            </p>

            <input
              id="categoryImageFile"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="mt-5 block w-full text-sm"
            />

            {preview && (
              <div className="mt-5 flex flex-col items-center">
                <img
                  src={preview}
                  alt="Category Preview"
                  className="h-36 w-36 rounded-xl border object-cover"
                />

                {imageFile && (
                  <>
                    <p className="mt-2 text-sm text-gray-500">
                      {imageFile.name}
                    </p>

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="mt-3 text-sm font-semibold text-red-500"
                    >
                      Remove Image
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-800">Active Category</p>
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

        <div className="flex justify-end gap-3 border-t pt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border px-5 py-3 font-semibold"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading
              ? "Uploading & Saving..."
              : editingCategory
                ? "Update Category"
                : "Save Category"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CategoryForm;
