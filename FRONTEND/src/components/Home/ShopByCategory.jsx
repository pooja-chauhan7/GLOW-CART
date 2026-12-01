import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
const API_URL = `${import.meta.env.VITE_API_URL}/api`;
function ShopByCategory() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
      const response = await fetch(`${API_URL}/categories`);

        const data = await response.json();

        const categoryList = Array.isArray(data)
          ? data
          : data.categories || data.data || [];

        setCategories(
          categoryList.filter(
            (category) => category.isActive !== false
          )
        );
      } catch (error) {
        console.error("Categories error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const getImage = (category) => {
    const image = category.image;

    if (typeof image === "string") return image;

    return (
      image?.url ||
      image?.secure_url ||
      category.imageUrl ||
      ""
    );
  };

  if (loading) {
    return (
      <section className="py-10 text-center">
        Loading categories...
      </section>
    );
  }

  return (
    <section className="bg-white py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[3px] text-pink-600">
              Find your favourites
            </p>

            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Shop by Category
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Explore beauty essentials for every need
            </p>
          </div>

          <Link
            to="/categories"
            className="text-sm font-semibold text-pink-600 hover:text-pink-700"
          >
            View All →
          </Link>
        </div>

        {categories.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No categories available.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/featured-products?category=${encodeURIComponent(
                  category.name
                )}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="mb-3 aspect-square w-full max-w-[150px] overflow-hidden rounded-full bg-pink-50 ring-1 ring-pink-100 transition-all duration-300 group-hover:scale-105 group-hover:ring-4 group-hover:ring-pink-100">
                  {getImage(category) ? (
                    <img
                      src={getImage(category)}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl font-bold text-pink-400">
                      {category.name?.charAt(0)}
                    </div>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-gray-800 transition-colors group-hover:text-pink-600 md:text-base">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ShopByCategory;