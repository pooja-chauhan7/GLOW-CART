
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import { LuTag, LuSparkles } from "react-icons/lu";

const CATEGORY_API_URL = `${import.meta.env.VITE_API_URL}/api/categories`;

function ShopByCategory() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const response = await fetch(CATEGORY_API_URL);

        if (!response.ok) {
          throw new Error("Categories could not be loaded.");
        }

        const data = await response.json();

        const categoryList = Array.isArray(data)
          ? data
          : Array.isArray(data.categories)
            ? data.categories
            : Array.isArray(data.data)
              ? data.data
              : data.category
                ? [data.category]
                : [];

        if (active) {
          setCategories(
            categoryList.filter(
              (category) =>
                category &&
                category.name &&
                category.isActive !== false
            )
          );
          setError("");
        }
      } catch (err) {
        console.error("Category fetch error:", err);

        if (active) {
          setError("Unable to load categories.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-[#fffafd] py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-8">

        {/* Editorial Heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#d63384] sm:text-xs">
              <LuSparkles size={15} />
              Curated for your beauty
            </div>

            <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-[#30232a] sm:text-4xl lg:text-5xl">
              Find Your Kind of <span className="text-[#d63384]">Glow.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-[#806d77] sm:text-base">
              From everyday essentials to your beauty favourites,
              discover a collection made for you.
            </p>
          </div>

          <Link
            to="/categories"
            className="group inline-flex w-fit items-center gap-2 border-b border-[#d63384] pb-2 text-xs font-bold uppercase tracking-wider text-[#b83270] transition-all hover:gap-4"
          >
            Explore All Categories
            <FaArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="aspect-[4/5] animate-pulse rounded-[22px] bg-[#fce8f0]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && categories.length === 0 && (
          <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-sm text-pink-700">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl bg-white py-12 text-center">
            <LuTag className="mx-auto text-3xl text-pink-400" />
            <p className="mt-3 text-sm text-gray-500">
              No categories available yet.
            </p>
          </div>
        )}

        {/* Premium Category Cards */}
        {!loading && categories.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category, index) => {
              const name = category.name;

              const image =
                typeof category.image === "string"
                  ? category.image.trim()
                  : category.image?.url ||
                    category.image?.secure_url ||
                    category.imageUrl ||
                    "";

              const subtitle =
                category.description || "Explore the collection";

              return (
                <Link
                  key={category._id || category.id || name}
                  to={`/featured-products?category=${encodeURIComponent(name)}`}
                  aria-label={`Explore ${name} collection`}
                  className={`group relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-gradient-to-br from-[#fce8f0] to-[#f6d5e2] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-100 sm:rounded-[24px] ${
                    index === 0 ? "lg:col-span-1" : ""
                  }`}
                >
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#d63384]">
                      <LuTag size={42} strokeWidth={1.1} />
                      <span className="px-3 text-center text-xs font-bold uppercase tracking-widest">
                        {name}
                      </span>
                    </div>
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#21131b]/80 via-[#21131b]/10 to-transparent transition-all duration-500 group-hover:from-[#21131b]/90" />

                  {/* Top Label */}
                  <div className="absolute left-3 top-3 sm:left-5 sm:top-5">
                    <span className="rounded-full border border-white/50 bg-white/90 px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-wider text-[#b83270] shadow-sm backdrop-blur-md sm:px-3 sm:text-[10px]">
                      {category.label || "THE COLLECTION"}
                    </span>
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-5">
                    <p className="mb-1.5 line-clamp-2 text-[9px] leading-4 text-white/80 sm:text-xs">
                      {subtitle}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold tracking-tight sm:text-xl lg:text-2xl">
                        {name}
                      </h3>

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#d63384] transition-all duration-300 group-hover:rotate-[-45deg] group-hover:bg-[#d63384] group-hover:text-white sm:h-10 sm:w-10">
                        <FaArrowRight size={13} />
                      </span>
                    </div>

                    <div className="mt-3 h-px w-0 bg-white/80 transition-all duration-500 group-hover:w-full" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default ShopByCategory;
