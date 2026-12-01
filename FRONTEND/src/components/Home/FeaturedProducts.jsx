
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import {
  LuHeart,
  LuStar,
  LuShoppingCart,
  LuSearch,
  LuX,
  LuSlidersHorizontal,
  LuChevronDown,
} from "react-icons/lu";

import { toast } from "react-toastify";

import {
  getWishlist,
  removeFromWishlist,
  addToWishlistAPI,
  removeFromWishlistAPI,
} from "../../pages/services/wishlist";

import {
  getCart,
  addToCart,
  updateCartQuantity,
} from "../../pages/services/cart";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const getCategoryName = (category) => {
  if (!category) return "Uncategorized";

  if (typeof category === "object") {
    return category.name || "Uncategorized";
  }

  return String(category);
};

const getCategoryId = (category) => {
  if (!category) return "";

  if (typeof category === "object") {
    return String(category._id || category.id || "");
  }

  return String(category);
};

const getProductId = (product) =>
  String(product?._id || product?.id || "");

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  if (image.startsWith("/")) {
    return `${import.meta.env.VITE_API_URL}${image}`;
  }

  return image;
};

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState(() => getCart());

  const [searchParams] = useSearchParams();
  const location = useLocation();

  const isFullPage = location.pathname === "/featured-products";

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All"
  );

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );

  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedSkinType, setSelectedSkinType] = useState("All");
  const [selectedConcern, setSelectedConcern] = useState("All");

  const [discountOnly, setDiscountOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  const [sortBy, setSortBy] = useState("featured");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [maxPrice, setMaxPrice] = useState(0);

  // SYNC URL SEARCH PARAMETERS
  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "All");
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  // FETCH PRODUCTS AND CATEGORIES
  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch(`${API_URL}/products`),
          fetch(`${API_URL}/categories`),
        ]);

        if (!productsResponse.ok || !categoriesResponse.ok) {
          throw new Error("Unable to load products or categories.");
        }

        const productsData = await productsResponse.json();
        const categoriesData = await categoriesResponse.json();

        const productsList = Array.isArray(productsData)
          ? productsData
          : productsData.products;

        const categoriesList = Array.isArray(categoriesData)
          ? categoriesData
          : categoriesData.categories;

        if (!Array.isArray(productsList)) {
          throw new Error("Server could not return products.");
        }

        if (active) {
          setProducts(productsList);

          setCategories(
            Array.isArray(categoriesList) ? categoriesList : []
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load products.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, []);

  // SYNC WISHLIST
  useEffect(() => {
    const syncWishlist = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("glowWishlist") || "[]"
        );

        setWishlist(Array.isArray(saved) ? saved : []);
      } catch {
        setWishlist([]);
      }
    };

    syncWishlist();

    window.addEventListener("wishlistUpdated", syncWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", syncWishlist);
    };
  }, []);

  // SYNC CART
  useEffect(() => {
    const syncCart = () => {
      setCart(getCart());
    };

    syncCart();

    window.addEventListener("cartUpdated", syncCart);

    return () => {
      window.removeEventListener("cartUpdated", syncCart);
    };
  }, []);

  // MAXIMUM PRODUCT PRICE
  const maximumPrice = useMemo(
    () =>
      Math.max(
        0,
        ...products.map((product) => Number(product.price || 0))
      ),
    [products]
  );

  useEffect(() => {
    setMaxPrice(maximumPrice);
  }, [maximumPrice]);

  // CATEGORY OPTIONS
  const categoryOptions = useMemo(() => {
    const unique = new Map();

    categories.forEach((category) => {
      const id = getCategoryId(category);
      const name = getCategoryName(category);

      if (
        id &&
        name !== "Uncategorized" &&
        category.isActive !== false
      ) {
        unique.set(id, { id, name });
      }
    });

    products.forEach((product) => {
      const id = getCategoryId(product.category);
      const name = getCategoryName(product.category);

      if (
        id &&
        name !== "Uncategorized" &&
        !unique.has(id)
      ) {
        unique.set(id, { id, name });
      }
    });

    return [{ id: "All", name: "All Products" }, ...unique.values()];
  }, [categories, products]);

  // DYNAMIC FILTER OPTIONS
  const brandOptions = useMemo(
    () =>
      [...new Set(products.map((p) => String(p.brand || "").trim()).filter(Boolean))].sort(),
    [products]
  );

  const skinTypeOptions = useMemo(
    () =>
      [...new Set(products.map((p) => String(p.skinType || "").trim()).filter(Boolean))].sort(),
    [products]
  );

  const concernOptions = useMemo(
    () =>
      [...new Set(products.map((p) => String(p.concern || "").trim()).filter(Boolean))].sort(),
    [products]
  );

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let result = products.filter((product) => {
      const categoryId = getCategoryId(product.category);

      const categoryName = getCategoryName(product.category)
        .trim()
        .toLowerCase();

      const matchesCategory =
        selectedCategory === "All" ||
        categoryId === String(selectedCategory) ||
        categoryName === String(selectedCategory).toLowerCase();

      const matchesSearch =
        !query ||
        String(product.name || "").toLowerCase().includes(query) ||
        String(product.brand || "").toLowerCase().includes(query) ||
        categoryName.includes(query) ||
        String(product.description || "").toLowerCase().includes(query);

      const matchesBrand =
        selectedBrand === "All" ||
        String(product.brand || "") === selectedBrand;

      const matchesSkinType =
        selectedSkinType === "All" ||
        String(product.skinType || "") === selectedSkinType;

      const matchesConcern =
        selectedConcern === "All" ||
        String(product.concern || "") === selectedConcern;

      const matchesPrice =
        Number(product.price || 0) <= maxPrice;

      const matchesDiscount =
        !discountOnly ||
        Number(product.discountPercentage || 0) > 0;

      const matchesRating =
        Number(product.rating || 0) >= minRating;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesBrand &&
        matchesSkinType &&
        matchesConcern &&
        matchesPrice &&
        matchesDiscount &&
        matchesRating
      );
    });

    if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "newest") {
      result.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    } else if (sortBy === "discount") {
      result.sort(
        (a, b) =>
          Number(b.discountPercentage || 0) -
          Number(a.discountPercentage || 0)
      );
    } else if (sortBy === "rating") {
      result.sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    } else if (sortBy === "featured") {
      result.sort(
        (a, b) =>
          Number(b.isBestSeller) - Number(a.isBestSeller)
      );
    }

    return result;
  }, [
    products,
    selectedCategory,
    searchQuery,
    selectedBrand,
    selectedSkinType,
    selectedConcern,
    maxPrice,
    discountOnly,
    minRating,
    sortBy,
  ]);

  // ACTIVE FILTER COUNT
  const activeFilterCount = [
    selectedCategory !== "All",
    selectedBrand !== "All",
    selectedSkinType !== "All",
    selectedConcern !== "All",
    discountOnly,
    minRating > 0,
    maxPrice < maximumPrice,
  ].filter(Boolean).length;

  // CLEAR FILTERS
  const clearAllFilters = () => {
    setSelectedCategory("All");
    setSelectedBrand("All");
    setSelectedSkinType("All");
    setSelectedConcern("All");
    setDiscountOnly(false);
    setMinRating(0);
    setMaxPrice(maximumPrice);
    setSearchQuery("");
    setSortBy("featured");
  };

  // WISHLIST
  const isWishlisted = (productId) =>
    wishlist.some(
      (item) =>
        getProductId(item) === String(productId) ||
        String(item?.productId || "") === String(productId)
    );

  // CART QUANTITY
  const getCartQuantity = (productId) => {
    const item = cart.find(
      (item) =>
        String(item.id || item._id || item.productId) ===
        String(productId)
    );

    return item ? Number(item.quantity || 1) : 0;
  };

  // HANDLE WISHLIST
  const handleWishlist = async (product) => {
    const productId = getProductId(product);

    if (!productId) {
      toast.error("Invalid product");
      return;
    }

    const productData = {
      ...product,
      id: productId,
      category: getCategoryName(product.category),
      image: getImageUrl(product.image),
    };

    const alreadyAdded = isWishlisted(productId);
    const token = localStorage.getItem("token");

    try {
      if (token) {
        const updatedWishlist = alreadyAdded
          ? await removeFromWishlistAPI(productId)
          : await addToWishlistAPI(productId);

        const normalizedWishlist = (
          Array.isArray(updatedWishlist) ? updatedWishlist : []
        ).map((item) => ({
          ...item,
          id: getProductId(item),
        }));

        localStorage.setItem(
          "glowWishlist",
          JSON.stringify(normalizedWishlist)
        );

        setWishlist(normalizedWishlist);
        window.dispatchEvent(new Event("wishlistUpdated"));
      } else {
        if (alreadyAdded) {
          removeFromWishlist(productId);
        } else {
          addToWishlist(productData);
        }

        setWishlist(getWishlist());
      }

      toast.success(
        alreadyAdded
          ? "Removed from wishlist"
          : "Added to wishlist"
      );
    } catch (err) {
      toast.error(err.message || "Unable to update wishlist");
    }
  };

  // ADD TO CART
  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) {
      toast.error("This product is out of stock");
      return;
    }

    try {
      addToCart({
        ...product,
        id: getProductId(product),
        category: getCategoryName(product.category),
        image: getImageUrl(product.image),
      });

      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Unable to add product to cart");
    }
  };

  // INCREASE QUANTITY
  const handleIncreaseQuantity = (product) => {
    if (getCartQuantity(getProductId(product)) >= Number(product.stock)) {
      toast.error("Available stock limit reached");
      return;
    }

    addToCart({
      ...product,
      id: getProductId(product),
      category: getCategoryName(product.category),
      image: getImageUrl(product.image),
    });
  };

  // DECREASE QUANTITY
  const handleDecreaseQuantity = (product) => {
    const productId = getProductId(product);
    const currentQuantity = getCartQuantity(productId);

    if (currentQuantity <= 0) return;

    updateCartQuantity(productId, currentQuantity - 1);
  };

  // FILTER SIDEBAR
  const FilterSidebar = () => (
    <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LuSlidersHorizontal className="text-pink-600" size={19} />
          <h3 className="text-lg font-bold text-gray-900">Filters</h3>
        </div>

        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-pink-600 hover:text-pink-800"
        >
          Clear All
        </button>
      </div>

      {/* CATEGORY */}
      <div className="border-t border-gray-100 py-5">
        <h4 className="mb-4 font-semibold text-gray-800">Category</h4>

        <div className="space-y-3">
          {categoryOptions.map((category) => (
            <label
              key={category.id}
              className="flex cursor-pointer items-center gap-3 text-sm text-gray-600 hover:text-pink-600"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category.id}
                onChange={() => setSelectedCategory(category.id)}
                className="h-4 w-4 accent-pink-600"
              />
              {category.name}
            </label>
          ))}
        </div>
      </div>

      {/* BRAND */}
      {brandOptions.length > 0 && (
        <div className="border-t border-gray-100 py-5">
          <h4 className="mb-3 font-semibold text-gray-800">Brand</h4>

          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-pink-400"
          >
            <option value="All">All Brands</option>

            {brandOptions.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* PRICE RANGE */}
      <div className="border-t border-gray-100 py-5">
        <div className="mb-3 flex justify-between gap-2">
          <h4 className="font-semibold text-gray-800">Price Range</h4>

          <span className="text-sm font-semibold text-pink-600">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={Math.max(maximumPrice, 1)}
          value={Math.min(maxPrice, maximumPrice)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full cursor-pointer accent-pink-600"
        />

        <div className="mt-2 flex justify-between text-xs text-gray-400">
          <span>₹0</span>
          <span>₹{maximumPrice.toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* SKIN TYPE */}
      {skinTypeOptions.length > 0 && (
        <div className="border-t border-gray-100 py-5">
          <h4 className="mb-3 font-semibold text-gray-800">Skin Type</h4>

          <select
            value={selectedSkinType}
            onChange={(e) => setSelectedSkinType(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-pink-400"
          >
            <option value="All">All Skin Types</option>

            {skinTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* SKIN CONCERN */}
      {concernOptions.length > 0 && (
        <div className="border-t border-gray-100 py-5">
          <h4 className="mb-3 font-semibold text-gray-800">Skin Concern</h4>

          <select
            value={selectedConcern}
            onChange={(e) => setSelectedConcern(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-pink-400"
          >
            <option value="All">All Concerns</option>

            {concernOptions.map((concern) => (
              <option key={concern} value={concern}>
                {concern}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* DISCOUNT */}
      <div className="border-t border-gray-100 py-5">
        <h4 className="mb-3 font-semibold text-gray-800">Offers</h4>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={(e) => setDiscountOnly(e.target.checked)}
            className="h-4 w-4 accent-pink-600"
          />
          Products on discount
        </label>
      </div>

      {/* RATING */}
      <div className="border-t border-gray-100 py-5">
        <h4 className="mb-4 font-semibold text-gray-800">Customer Rating</h4>

        {[4, 3, 2, 1].map((rating) => (
          <label
            key={rating}
            className="mb-3 flex cursor-pointer items-center gap-3 text-sm text-gray-600"
          >
            <input
              type="radio"
              name="rating"
              checked={minRating === rating}
              onChange={() => setMinRating(rating)}
              className="h-4 w-4 accent-pink-600"
            />

            <span className="flex items-center gap-1">
              {rating}+

              <LuStar
                size={14}
                className="fill-amber-400 text-amber-400"
              />
            </span>
          </label>
        ))}

        <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
          <input
            type="radio"
            name="rating"
            checked={minRating === 0}
            onChange={() => setMinRating(0)}
            className="h-4 w-4 accent-pink-600"
          />
          All Ratings
        </label>
      </div>
    </aside>
  );

  // PRODUCT CARD
  const ProductCard = ({ product }) => {
    const productId = getProductId(product);
    const outOfStock = Number(product.stock) <= 0;
    const imageUrl = getImageUrl(product.image);
    const wishlisted = isWishlisted(productId);
    const quantity = getCartQuantity(productId);

    const discountPrice =
      product.discountPrice ??
      product.price -
        (product.price * Number(product.discountPercentage || 0)) / 100;

    return (
      <article className="group overflow-hidden rounded-2xl border border-pink-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-100">
        <div className="relative flex h-64 items-center justify-center overflow-hidden bg-[#fff7fa] p-5">
          {product.isBestSeller && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-pink-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-md">
              ★ Bestseller
            </span>
          )}

          {Number(product.discountPercentage) > 0 && (
            <span className="absolute bottom-3 left-3 z-10 rounded-full bg-white px-3 py-1 text-xs font-bold text-pink-600 shadow-sm">
              {product.discountPercentage}% OFF
            </span>
          )}

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="text-sm text-gray-400">
              No image available
            </span>
          )}

          <button
            type="button"
            onClick={() => handleWishlist(product)}
            aria-label="Toggle wishlist"
            className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-110 ${
              wishlisted ? "text-pink-600" : "text-gray-500"
            }`}
          >
            <LuHeart
              size={19}
              fill={wishlisted ? "currentColor" : "none"}
            />
          </button>

          {outOfStock && (
            <span className="absolute bottom-3 rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white">
              Out of Stock
            </span>
          )}
        </div>

        <div className="p-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-pink-500">
            {getCategoryName(product.category)}
          </p>

          <h3 className="min-h-12 text-base font-semibold leading-6 text-gray-900">
            {product.name}
          </h3>

          {product.brand && (
            <p className="mt-1 text-xs text-gray-400">
              {product.brand}
            </p>
          )}

          <Link
            to={`/product/${productId}`}
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-pink-600 transition hover:text-pink-800"
          >
            View Details
            <FaArrowRight size={13} />
          </Link>

          <div className="mt-2 flex items-center gap-1 text-sm text-amber-500">
            <LuStar size={15} fill="currentColor" />

            <span className="font-medium">
              {Number(product.rating || 0).toFixed(1)}
            </span>

            <span className="text-gray-400">(Reviews)</span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col items-start">
              {Number(product.discountPercentage) > 0 ? (
                <>
                  <span className="text-xl font-bold text-pink-600">
                    ₹{Number(discountPrice).toLocaleString("en-IN")}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-gray-400 line-through">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </span>

                    <span className="rounded-full bg-pink-100 px-2 py-1 text-xs font-bold text-pink-600">
                      {product.discountPercentage}% OFF
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-xl font-bold text-gray-900">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {outOfStock ? (
              <button
                type="button"
                disabled
                className="shrink-0 rounded-xl bg-gray-300 px-3 py-2.5 text-xs font-semibold text-white"
              >
                Unavailable
              </button>
            ) : quantity > 0 ? (
              <div className="flex shrink-0 flex-col items-center gap-1">
                <div className="flex items-center gap-3 rounded-xl border border-pink-200 bg-pink-50 px-2 py-2">
                  <button
                    type="button"
                    onClick={() => handleDecreaseQuantity(product)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white font-bold text-pink-600 shadow-sm hover:bg-pink-100"
                  >
                    −
                  </button>

                  <span className="min-w-5 text-center font-bold text-pink-700">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleIncreaseQuantity(product)}
                    disabled={quantity >= Number(product.stock)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white font-bold text-pink-600 shadow-sm hover:bg-pink-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <span className="text-xs font-semibold text-pink-600">
                  In Cart: {quantity}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleAddToCart(product)}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-pink-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-600"
              >
                <LuShoppingCart size={16} />
                Add
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="min-h-screen bg-[#fffdfd] px-4 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-pink-600">
              Made for your glow
            </p>

            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              {isFullPage ? "Shop All Products" : "Featured Products"}
            </h2>

            <p className="mt-2 text-gray-500">
              Your beauty favourites, all in one place.
            </p>
          </div>

          {!isFullPage && (
            <Link
              to="/featured-products"
              className="flex items-center gap-2 font-semibold text-pink-600 transition hover:text-pink-700"
            >
              View All <FaArrowRight size={18} />
            </Link>
          )}
        </div>

        {/* SEARCH */}
      {/* SEARCH - ONLY ON FEATURED PRODUCTS PAGE */}
{isFullPage && (
  <div className="mb-6">
    <div className="flex items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 py-3 transition focus-within:border-pink-400 focus-within:ring-2 focus-within:ring-pink-100">
      <LuSearch size={20} className="shrink-0 text-pink-500" />

      <input
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Search beauty products, brands..."
        className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
        aria-label="Search products"
      />

      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery("")}
          className="shrink-0 rounded-full p-1 text-gray-500 transition hover:bg-pink-50 hover:text-pink-600"
          aria-label="Clear search"
        >
          <LuX size={18} />
        </button>
      )}
    </div>

    {searchQuery.trim() && !loading && !error && (
      <p className="mt-2 text-sm text-gray-500">
        {filteredProducts.length} product(s) found
      </p>
    )}
  </div>
)}

        {/* MOBILE FILTER BUTTON */}
        {isFullPage && (
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700"
            >
              <LuSlidersHorizontal size={17} />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-pink-500 px-2 py-0.5 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="text-sm text-gray-500">
              {filteredProducts.length} Products
            </span>
          </div>
        )}

        {/* MOBILE FILTER DRAWER */}
        {isFullPage && mobileFiltersOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/40"
            />

            <div className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-hidden bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h3 className="text-lg font-bold text-gray-900">
                  Filters
                </h3>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-full bg-pink-50 p-2 text-pink-600"
                  aria-label="Close filters"
                >
                  <LuX size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <FilterSidebar />
              </div>

              <div className="flex gap-3 border-t border-gray-100 p-4">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="flex-1 rounded-xl border border-pink-200 py-3 text-sm font-semibold text-pink-600"
                >
                  Clear All
                </button>

                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 rounded-xl bg-pink-500 py-3 text-sm font-semibold text-white"
                >
                  Show {filteredProducts.length} Products
                </button>
              </div>
            </div>
          </div>
        )}

      

        {/* LOADING */}
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading products...
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-pink-50 px-4 py-12 text-center">
            <p className="font-semibold text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-pink-500 px-5 py-2 text-white hover:bg-pink-600"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* PRODUCT LISTING LAYOUT */}
            <div
              className={
                isFullPage
                  ? "grid grid-cols-1 items-start gap-8 lg:grid-cols-[250px_minmax(0,1fr)]"
                  : "grid grid-cols-1 gap-6"
              }
            >
              {/* DESKTOP SIDEBAR */}
              {isFullPage && (
                <div className="sticky top-24 hidden lg:block">
                  <FilterSidebar />
                </div>
              )}

              {/* PRODUCTS */}
              <div className="min-w-0">

                {/* SORT AND COUNT */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Showing{" "}
                      <strong className="text-gray-900">
                        {filteredProducts.length}
                      </strong>{" "}
                      products
                    </p>
                  </div>

                  {isFullPage && (
                    <div className="flex items-center gap-2">
                      <label className="whitespace-nowrap text-sm text-gray-500">
                        Sort by:
                      </label>

                      <div className="relative">
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-gray-700 outline-none focus:border-pink-400"
                        >
                          <option value="featured">Featured</option>
                          <option value="newest">New Arrivals</option>
                          <option value="price-low">Price: Low to High</option>
                          <option value="price-high">Price: High to Low</option>
                          <option value="discount">Best Discount</option>
                          <option value="rating">Top Rated</option>
                        </select>

                        <LuChevronDown
                          size={15}
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* ACTIVE FILTERS */}
                {isFullPage && activeFilterCount > 0 && (
                  <div className="mb-5 flex flex-wrap items-center gap-2">
                    {selectedCategory !== "All" && (
                      <button
                        onClick={() => setSelectedCategory("All")}
                        className="flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-medium text-pink-700"
                      >
                        {categoryOptions.find(
                          (item) => item.id === selectedCategory
                        )?.name || "Category"}
                        <LuX size={13} />
                      </button>
                    )}

                    {selectedBrand !== "All" && (
                      <button
                        onClick={() => setSelectedBrand("All")}
                        className="flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-medium text-pink-700"
                      >
                        {selectedBrand}
                        <LuX size={13} />
                      </button>
                    )}

                    {selectedSkinType !== "All" && (
                      <button
                        onClick={() => setSelectedSkinType("All")}
                        className="flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-medium text-pink-700"
                      >
                        {selectedSkinType}
                        <LuX size={13} />
                      </button>
                    )}

                    {selectedConcern !== "All" && (
                      <button
                        onClick={() => setSelectedConcern("All")}
                        className="flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-medium text-pink-700"
                      >
                        {selectedConcern}
                        <LuX size={13} />
                      </button>
                    )}

                    {discountOnly && (
                      <button
                        onClick={() => setDiscountOnly(false)}
                        className="flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1.5 text-xs font-medium text-pink-700"
                      >
                        On Discount
                        <LuX size={13} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-xs font-semibold text-gray-500 underline hover:text-pink-600"
                    >
                      Clear All
                    </button>
                  </div>
                )}

                {/* PRODUCT GRID */}
                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl border border-pink-100 bg-white px-4 py-16 text-center">
                    <LuSearch
                      size={32}
                      className="mx-auto mb-4 text-pink-300"
                    />

                    <p className="text-lg font-semibold text-gray-800">
                      No products found
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Try changing your search or filters.
                    </p>

                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 rounded-xl bg-pink-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-600"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {(isFullPage
                      ? filteredProducts
                      : filteredProducts.slice(0, 8)
                    ).map((product) => (
                      <ProductCard
                        key={getProductId(product)}
                        product={product}
                      />
                    ))}
                  </div>
                )}

                {!isFullPage && filteredProducts.length > 8 && (
                  <div className="mt-10 text-center">
                    <Link
                      to="/featured-products"
                      className="inline-flex items-center gap-2 rounded-xl bg-pink-500 px-7 py-3 font-semibold text-white shadow-md shadow-pink-100 transition hover:bg-pink-600"
                    >
                      View All Products
                      <FaArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
