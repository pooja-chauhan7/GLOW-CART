
function CategoryList({
  categories = [],
  loading = false,
  onEdit,
  onDelete,
  onRefresh,
}) {
  return (
    <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            All Categories
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your Glow Cart categories
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-xl border border-pink-200 px-4 py-2 text-sm font-semibold text-pink-600 hover:bg-pink-50 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-500">
          Loading categories...
        </p>
      ) : categories.length === 0 ? (
        <div className="rounded-xl bg-gray-50 py-12 text-center">
          <p className="font-semibold text-gray-700">
            No categories found
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Add your first category to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category._id}
              className="overflow-hidden rounded-xl border border-gray-100 transition hover:shadow-md"
            >
              <div className="h-44 bg-pink-50">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-gray-800">
                    {category.name}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      category.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-2 min-h-10 text-sm text-gray-500">
                  {category.description || "No description available"}
                </p>

                <div className="mt-4 flex gap-2 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    className="flex-1 rounded-lg bg-pink-50 py-2 text-sm font-semibold text-pink-600 hover:bg-pink-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(category._id)}
                    className="flex-1 rounded-lg bg-red-50 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default CategoryList;
