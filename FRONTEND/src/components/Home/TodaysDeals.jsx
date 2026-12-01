
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuHeart,
  LuShoppingCart,
  LuStar,
  LuArrowRight,
  LuBadgePercent,
  LuChevronRight,
} from "react-icons/lu";
import { toast } from "react-toastify";

import {
  getWishlist,
  addToWishlist,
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

const getProductId = (product) =>
  String(product?._id || product?.id || "");

const getCategoryName = (category) => {
  if (!category) return "Beauty";
  if (typeof category === "object") return category.name || "Beauty";
  return String(category);
};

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

const getPrice = (product) => {
  if (product.discountPrice != null) {
    return Number(product.discountPrice);
  }

  return (
    Number(product.price) -
    (Number(product.price) * Number(product.discountPercentage)) / 100
  );
};

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

function DealSkeleton() {
  return (
    <div className="flex gap-5 overflow-hidden">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="w-[245px] shrink-0 animate-pulse overflow-hidden rounded-2xl border border-pink-100 bg-white sm:w-[270px]"
        >
          <div className="h-64 bg-pink-50" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-20 rounded bg-pink-100" />
            <div className="h-5 w-full rounded bg-gray-100" />
            <div className="h-4 w-24 rounded bg-gray-100" />
            <div className="h-10 rounded-xl bg-pink-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TodaysDeals() {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState(() => getCart());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchDeals = async () => {
      try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to load deals");
        }

        const data = await response.json();

        const productList = Array.isArray(data)
          ? data
          : data.products || data.data || [];

        const deals = productList
          .filter((product) => {
            const discount = Number(product.discountPercentage || 0);
            const price = getPrice(product);

            return (
              discount > 0 &&
              price > 0 &&
              price < Number(product.price) &&
              Number(product.stock) > 0
            );
          })
          .sort(
            (a, b) =>
              Number(b.discountPercentage) -
              Number(a.discountPercentage)
          );

        if (active) {
          setProducts(deals);
        }
      } catch (error) {
        console.error("Today's Deals:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDeals();

    return () => {
      active = false;
    };
  }, []);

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

    const syncCart = () => setCart(getCart());

    syncWishlist();
    syncCart();

    window.addEventListener("wishlistUpdated", syncWishlist);
    window.addEventListener("cartUpdated", syncCart);

    return () => {
      window.removeEventListener("wishlistUpdated", syncWishlist);
      window.removeEventListener("cartUpdated", syncCart);
    };
  }, []);

  const isWishlisted = (productId) =>
    wishlist.some(
      (item) =>
        getProductId(item) === productId ||
        String(item?.productId || "") === productId
    );

  const getQuantity = (productId) => {
    const item = cart.find(
      (item) =>
        String(item.id || item._id || item.productId) === productId
    );

    return item ? Number(item.quantity || 1) : 0;
  };

  const handleWishlist = async (product) => {
    const productId = getProductId(product);
    const alreadyAdded = isWishlisted(productId);
    const token = localStorage.getItem("token");

    try {
      if (token) {
        const updated = alreadyAdded
          ? await removeFromWishlistAPI(productId)
          : await addToWishlistAPI(productId);

        const normalized = (
          Array.isArray(updated) ? updated : []
        ).map((item) => ({
          ...item,
          id: getProductId(item),
        }));

        localStorage.setItem(
          "glowWishlist",
          JSON.stringify(normalized)
        );

        setWishlist(normalized);
        window.dispatchEvent(new Event("wishlistUpdated"));
      } else {
        const productData = {
          ...product,
          id: productId,
          category: getCategoryName(product.category),
          image: getImageUrl(product.image),
        };

        if (alreadyAdded) {
          removeFromWishlist(productId);
        } else {
          addToWishlist(productData);
        }

        setWishlist(getWishlist());
      }

      toast.success(
        alreadyAdded ? "Removed from wishlist" : "Added to wishlist"
      );
    } catch (error) {
      toast.error(error.message || "Unable to update wishlist");
    }
  };

  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    try {
      addToCart({
        ...product,
        id: getProductId(product),
        category: getCategoryName(product.category),
        image: getImageUrl(product.image),
      });

      setCart(getCart());
      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Unable to add product");
    }
  };

  const handleDecrease = (product) => {
    const id = getProductId(product);
    const quantity = getQuantity(id);

    if (quantity > 0) {
      updateCartQuantity(id, quantity - 1);
      setCart(getCart());
    }
  };

  const handleIncrease = (product) => {
    const id = getProductId(product);
    const quantity = getQuantity(id);

    if (quantity >= Number(product.stock)) {
      toast.error("Available stock limit reached");
      return;
    }

    handleAddToCart(product);
  };

  if (loading) {
    return (
      <section className="py-5">
        <DealSkeleton />
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-pink-200 bg-[#fff8fa] px-5 py-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-100 text-pink-600">
          <LuBadgePercent size={28} />
        </div>

        <h3 className="mt-4 text-lg font-bold text-gray-900">
          New Beauty Deals Coming Soon!
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
          We're preparing exciting offers on your favourite beauty products.
          Explore our collection in the meantime.
        </p>

        <Link
          to="/featured-products"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
        >
          Explore Products
          <LuArrowRight size={16} />
        </Link>
      </section>
    );
  }

  return (
    <section className="py-3">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pink-100 text-pink-600">
            <LuBadgePercent size={16} />
          </span>
          <span>
            {products.length} discounted products available
          </span>
        </div>

        <Link
          to="/featured-products"
          className="inline-flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-pink-800 sm:text-sm"
        >
          Explore All
          <LuArrowRight size={15} />
        </Link>
      </div>

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5 sm:gap-5">
        {products.map((product) => {
          const id = getProductId(product);
          const image = getImageUrl(product.image);
          const quantity = getQuantity(id);
          const outOfStock = Number(product.stock) <= 0;
          const wishlisted = isWishlisted(id);

          const originalPrice = Number(product.price);
          const sellingPrice = getPrice(product);

          const savings = Math.max(0, originalPrice - sellingPrice);

          const discount = Math.round(
            Number(product.discountPercentage) ||
              ((savings / originalPrice) * 100)
          );

          return (
            <article
              key={id}
              className="group w-[245px] shrink-0 snap-start overflow-hidden rounded-[20px] border border-pink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl hover:shadow-pink-100 sm:w-[270px]"
            >
              {/* IMAGE */}
              <div className="relative flex h-64 items-center justify-center overflow-hidden bg-[#fff8fa] p-5">
                <Link
                  to={`/product/${id}`}
                  className="flex h-full w-full items-center justify-center"
                >
                  {image ? (
                    <img
                      src={image}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-gray-400">
                      <LuShoppingCart size={30} />
                      <span className="mt-2 text-xs">No image available</span>
                    </div>
                  )}
                </Link>

                {/* DISCOUNT */}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#e80071] px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-white shadow-md">
                  <LuBadgePercent size={13} />
                  {discount}% OFF
                </span>

                {/* BESTSELLER */}
                {product.isBestSeller && (
                  <span className="absolute bottom-3 left-3 rounded-full border border-pink-100 bg-white/95 px-3 py-1.5 text-[10px] font-bold text-pink-700 shadow-sm">
                    ★ Bestseller
                  </span>
                )}

                {/* WISHLIST */}
                <button
                  type="button"
                  onClick={() => handleWishlist(product)}
                  aria-label={
                    wishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-pink-100 bg-white shadow-sm transition hover:scale-110 hover:bg-pink-50 ${
                    wishlisted ? "text-[#e80071]" : "text-gray-500"
                  }`}
                >
                  <LuHeart
                    size={19}
                    fill={wishlisted ? "currentColor" : "none"}
                  />
                </button>
              </div>

              {/* PRODUCT INFO */}
              <div className="p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[1.5px] text-pink-600">
                  {getCategoryName(product.category)}
                </p>

                <Link to={`/product/${id}`}>
                  <h3 className="line-clamp-2 min-h-[42px] text-sm font-bold leading-5 text-gray-800 transition hover:text-pink-600">
                    {product.name}
                  </h3>
                </Link>

                {/* RATING */}
                <div className="mt-2 flex items-center gap-1.5">
                  <div className="flex items-center gap-1 rounded-md bg-[#fff5df] px-2 py-1 text-xs font-bold text-amber-700">
                    <LuStar size={12} fill="currentColor" />
                    {Number(product.rating || 0).toFixed(1)}
                  </div>

                  <span className="text-[10px] text-gray-400">
                    {product.reviewCount
                      ? `${product.reviewCount} reviews`
                      : "Beauty favourite"}
                  </span>
                </div>

                {/* PRICE */}
                <div className="mt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-extrabold text-gray-900">
                      ₹{formatPrice(sellingPrice)}
                    </span>

                    <span className="text-xs text-gray-400 line-through">
                      ₹{formatPrice(originalPrice)}
                    </span>
                  </div>

                  <p className="mt-1 text-[11px] font-semibold text-green-600">
                    You save ₹{formatPrice(savings)}
                  </p>
                </div>

                {/* CART BUTTONS */}
                {outOfStock ? (
                  <button
                    type="button"
                    disabled
                    className="mt-4 w-full cursor-not-allowed rounded-xl bg-gray-200 py-3 text-xs font-bold text-gray-500"
                  >
                    Out of Stock
                  </button>
                ) : quantity > 0 ? (
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-pink-200 bg-[#fff5f8] p-2">
                    <button
                      type="button"
                      onClick={() => handleDecrease(product)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-9 items-center justify-center rounded-lg bg-white text-lg font-bold text-pink-600 shadow-sm transition hover:bg-pink-100"
                    >
                      −
                    </button>

                    <span className="text-sm font-extrabold text-pink-700">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleIncrease(product)}
                      disabled={quantity >= Number(product.stock)}
                      aria-label="Increase quantity"
                      className="flex h-8 w-9 items-center justify-center rounded-lg bg-white text-lg font-bold text-pink-600 shadow-sm transition hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#e80071] py-3 text-xs font-bold text-white transition hover:bg-[#c90060]"
                  >
                    <LuShoppingCart size={16} />
                    Add to Bag
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-1 flex items-center justify-center gap-2 text-[10px] font-medium text-gray-400">
        <LuChevronRight size={14} />
        Swipe to explore more deals
      </div>
    </section>
  );
}
