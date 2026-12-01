
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const CATEGORY_API_URL = `${API_URL}/categories`;
const UPLOAD_API_URL = `${API_URL}/upload`;

function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    isActive: true,
  });

  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(CATEGORY_API_URL, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Categories load nahi hui");
        }

        const categories = Array.isArray(data)
          ? data
          : data.categories || data.data || [];

        const category = categories.find(
          (item) => item._id === id
        );

        if (!category) {
          throw new Error("Category not found");
        }

        setForm({
          name: category.name || "",
          description: category.description || "",
          image: category.image || "",
          isActive: category.isActive !== false,
        });
      } catch (error) {
        toast.error(error.message);
      } finally {
        setFetching(false);
      }
    };

    fetchCategory();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadImage = async () => {
    if (!imageFile) return form.image;

    const formData = new FormData();
    formData.append("image", imageFile);

    const token = localStorage.getItem("token");

    const response = await fetch(UPLOAD_API_URL, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Image upload failed");
    }

    const imageUrl = data.url || data.imageUrl || data.image;

    if (!imageUrl) {
      throw new Error("Image URL upload response mein nahi mili");
    }

    return imageUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name required hai");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const image = await uploadImage();

      const response = await fetch(`${CATEGORY_API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          image,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Category update nahi hui");
      }

      toast.success("Category successfully update ho gayi!");
      navigate("/admin/admincategory/category");
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="p-8">Loading category...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate("/admin/admincategory/category")}
          className="mb-5 font-medium text-pink-600 hover:underline"
        >
          ← Back to Categories
        </button>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-2xl font-bold text-gray-800">
            Edit Category
          </h1>
          <p className="mb-7 mt-2 text-gray-500">
            Update the selected category details.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Category Name *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Change Category Image
              </label>
              {form.image && (
                <img
                  src={form.image}
                  alt="Current category"
                  className="mb-3 h-24 w-24 rounded-lg border object-cover"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
              <input
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Image URL"
                className="mt-3 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-pink-500"
              />
            </div>

            <label className="flex items-center gap-3 text-gray-700">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-4 w-4 accent-pink-600"
              />
              Category is active
            </label>

            <div className="flex flex-wrap gap-3 border-t pt-5">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-pink-600 px-6 py-3 font-semibold text-white hover:bg-pink-700 disabled:opacity-60"
              >
                {loading ? "Updating..." : "Update Category"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/admincategory/category")}
                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditCategory;
