
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
const API_URL = `${import.meta.env.VITE_API_URL}/api`;
function AdminCategory() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/categories`, {

          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Categories load nahi hui");
        }

        setCategories(
          Array.isArray(data)
            ? data
            : data.categories || data.data || []
        );
      } catch (error) {
        console.error("Category fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Kya tum ye category delete karna chahti ho?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/categories/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Category delete nahi hui");
      }

      setCategories((previous) =>
        previous.filter((category) => category._id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return <div className="p-8">Loading categories...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Category Management
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your store categories
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/admincategory/add")}
            className="rounded-lg bg-pink-600 px-5 py-3 font-semibold text-white hover:bg-pink-700"
          >
            + Add Category
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {categories.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No categories found. Add your first category.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-pink-50 text-gray-700">
                  <tr>
                    <th className="p-4">Image</th>
                    <th className="p-4">Category Name</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category._id} className="border-t">
                      <td className="p-4">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                            No image
                          </div>
                        )}
                      </td>

                      <td className="p-4 font-medium text-gray-800">
                        {category.name}
                      </td>

                      <td className="max-w-xs p-4 text-gray-500">
                        {category.description || "—"}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            category.isActive !== false
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {category.isActive !== false ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() =>
                              navigate(
                                `/admin/admincategory/edit/${category._id}`
                              )
                            }
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(category._id)}
                            className="font-medium text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminCategory;
