import { useState } from "react";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuX,
  LuImage,
  LuSearch,
  LuRefreshCw,
} from "react-icons/lu";

const AdminProducts = ({
  showForm,
  openAddForm,
  editingId,
  form,
  handleChange,
  categoryFetching,
  activeCategories,
  setCategoryImageFile,
  loading,
  cancelEdit,
  handleSubmit,
  filteredProducts,
  products,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  categories,
  getCategoryName,
  money,
  handleEdit,
  handleDelete,
}) => {
  const [imagePreview, setImagePreview] = useState(form.image || "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Product Management
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Add, edit, and organize your store products.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-pink-200 hover:bg-pink-700"
        >
          <LuPlus size={18} />
          Add Product
        </button>
      </div>

      {showForm && (
        <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">
              {editingId ? "Edit Product" : "Add New Product"}
            </h3>
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-xl border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
            >
              <LuX size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold text-gray-700">
              Product Name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Matte Lipstick"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-pink-500"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-gray-700">
              Category *
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none focus:border-pink-500"
              >
                <option value="">Select Category</option>
                {categoryFetching ? (
                  <option disabled>Loading categories...</option>
                ) : (
                  activeCategories.map((cat) => (
                    <option key={cat._id || cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="space-y-2 text-sm font-semibold text-gray-700">
              Price (₹) *
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="499"
                required
                min="0"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-pink-500"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-gray-700">
              Stock Units *
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                placeholder="25"
                required
                min="0"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-pink-500"
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-gray-700 sm:col-span-2">
              Image URL or Upload File
              <div className="flex gap-3">
                <input
                  name="image"
                  value={form.image}
                  onChange={(e) => {
                    handleChange(e);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-pink-500"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setCategoryImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                />
              </div>
            </label>

            <label className="space-y-2 text-sm font-semibold text-gray-700 sm:col-span-2">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write product description here..."
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-pink-500"
              />
            </label>

            {imagePreview && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-semibold text-gray-500">
                  Image Preview:
                </p>
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-28 w-28 rounded-xl border border-gray-100 object-cover"
                />
              </div>
            )}

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-pink-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-pink-700 disabled:opacity-60"
              >
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Product"
                  : "Save Product"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <LuSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-pink-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-pink-500"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm font-semibold text-gray-500">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <LuRefreshCw className="mx-auto text-gray-300" size={38} />
            <p className="mt-3 text-sm text-gray-500">No products found matching your filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                  <th className="pb-4 font-semibold">Product</th>
                  <th className="pb-4 font-semibold">Category</th>
                  <th className="pb-4 font-semibold">Price</th>
                  <th className="pb-4 font-semibold">Stock</th>
                  <th className="pb-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 text-pink-400">
                            <LuImage size={20} />
                          </div>
                        )}
                        <div>
                          <span className="block font-semibold text-gray-800">
                            {product.name}
                          </span>
                          <span className="block max-w-xs truncate text-xs text-gray-400">
                            {product.description || "No description"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-sm text-gray-600">
                      {getCategoryName(product.category) || "Uncategorized"}
                    </td>
                    <td className="py-4 text-sm font-semibold text-gray-800">
                      {money(Number(product.price || 0))}
                    </td>
                    <td className="py-4">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                          Number(product.stock || 0) <= 5
                            ? "bg-red-50 text-red-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {product.stock ?? 0} units
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:border-pink-200 hover:bg-pink-50 hover:text-pink-600"
                          title="Edit"
                        >
                          <LuPencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <LuTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminProducts;