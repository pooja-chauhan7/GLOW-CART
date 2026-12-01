
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import {
  LuHeart,
  LuStar,
  LuShoppingCart,
} from "react-icons/lu";
import { toast } from "react-toastify";

import {
  getWishlist,
  removeFromWishlist,
  addToWishlist,
  addToWishlistAPI,
  removeFromWishlistAPI,
} from "../../pages/services/wishlist";

import {
  getCart,
  addToCart,
  updateCartQuantity,
} from "../../pages/services/cart";
const API_URL = import.meta.env.VITE_API_URL;

const getProductId = (product) =>
  String(product?._id || product?.id || "");

const getCategoryName = (category) =>
  typeof category === "object"
    ? category?.name || "Beauty"
    : category || "Beauty";

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  if (image.startsWith("/")) return `${API_URL}${image}`;
  return image;
};

export default function Bestsellers() {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState(() => getCart());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestsellers = async () => {
      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Unable to load bestsellers");
        }

        const list = Array.isArray(data)
          ? data
          : data.products || [];

        const selectedProducts = list.filter(
          (product) =>
            product.isBestSeller === true ||
            product.isBestSeller === "true"
        );

        console.log("Bestseller products:", selectedProducts);
        setProducts(selectedProducts);
      } catch (error) {
        console.error("Bestseller error:", error);
        toast.error(error.message || "Unable to load bestsellers");
      } finally {
        setLoading(false);
      }
    };

    fetchBestsellers();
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

    syncWishlist();
    window.addEventListener("wishlistUpdated", syncWishlist);

    return () =>
      window.removeEventListener("wishlistUpdated", syncWishlist);
  }, []);

  useEffect(() => {
    const syncCart = () => setCart(getCart());

    syncCart();
    window.addEventListener("cartUpdated", syncCart);

    return () =>
      window.removeEventListener("cartUpdated", syncCart);
  }, []);

  const isWishlisted = (id) =>
    wishlist.some(
      (item) =>
        getProductId(item) === id ||
        String(item?.productId || "") === id
    );

  const getQuantity = (id) => {
    const item = cart.find(
      (item) =>
        String(item.id || item._id || item.productId) === id
    );
    return item ? Number(item.quantity || 1) : 0;
  };

  const handleWishlist = async (product) => {
    const id = getProductId(product);
    const alreadyAdded = isWishlisted(id);
    const token = localStorage.getItem("token");

    try {
      if (token) {
        const updated = alreadyAdded
          ? await removeFromWishlistAPI(id)
          : await addToWishlistAPI(id);

        const normalized = (Array.isArray(updated) ? updated : [])
          .map((item) => ({ ...item, id: getProductId(item) }));

        localStorage.setItem("glowWishlist", JSON.stringify(normalized));
        setWishlist(normalized);
        window.dispatchEvent(new Event("wishlistUpdated"));
      } else {
        if (alreadyAdded) {
          removeFromWishlist(id);
        } else {
          addToWishlist({
            ...product,
            id,
            category: getCategoryName(product.category),
            image: getImageUrl(product.image),
          });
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
      toast.error("This product is out of stock");
      return;
    }

    addToCart({
      ...product,
      id: getProductId(product),
      category: getCategoryName(product.category),
      image: getImageUrl(product.image),
    });

    toast.success(`${product.name} added to cart`);
  };

  const handleQuantity = (product, quantity) => {
    const id = getProductId(product);

    if (quantity < 0) return;

    if (quantity > Number(product.stock)) {
      toast.error("Available stock limit reached");
      return;
    }

    updateCartQuantity(id, quantity);
  };

  return (
    <section className="bg-white px-4 py-12 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-pink-600">
              Customer favourites
            </p>

            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Bestsellers
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              The beauty picks everyone is loving.
            </p>
          </div>

          <Link
            to="/featured-products"
            className="flex items-center gap-2 font-semibold text-pink-600 hover:text-pink-700"
          >
            View All <FaArrowRight />
          </Link>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading bestsellers...
          </p>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-pink-100 bg-pink-50/50 px-5 py-12 text-center">
            <span className="text-4xl">💗</span>
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Bestsellers selected yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Select products as Bestsellers from your Admin Panel.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const id = getProductId(product);
              const quantity = getQuantity(id);
              const outOfStock = Number(product.stock) <= 0;
              const wishlisted = isWishlisted(id);
              const image = getImageUrl(product.image);

              const discounted =
                Number(product.discountPercentage) > 0;

              const finalPrice = discounted
                ? Number(
                    product.discountPrice ??
                    product.price -
                      (product.price * product.discountPercentage) / 100
                  )
                : Number(product.price || 0);

              return (
                <article
                  key={id}
                  className="group overflow-hidden rounded-2xl border border-pink-100 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-100"
                >
                  <div className="relative flex h-64 items-center justify-center bg-pink-50 p-5">

                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-sm text-gray-400">
                        No image available
                      </span>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-pink-600 px-3 py-1 text-xs font-bold text-white">
                      BESTSELLER
                    </span>

                    {discounted && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-pink-600">
                        {product.discountPercentage}% OFF
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleWishlist(product)}
                      className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow ${
                        wishlisted ? "text-pink-600" : "text-gray-500"
                      }`}
                      aria-label="Toggle wishlist"
                    >
                      <LuHeart
                        size={19}
                        fill={wishlisted ? "currentColor" : "none"}
                      />
                    </button>

                    {outOfStock && (
                      <span className="absolute inset-x-0 bottom-0 bg-black/70 py-2 text-center text-xs font-semibold text-white">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-pink-500">
                      {getCategoryName(product.category)}
                    </p>

                    <h3 className="min-h-12 font-bold text-gray-900">
                      {product.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-1 text-sm text-amber-500">
                      <LuStar size={15} fill="currentColor" />
                      {Number(product.rating || 0).toFixed(1)}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xl font-extrabold text-gray-900">
                          ₹{finalPrice.toLocaleString("en-IN")}
                        </p>

                        {discounted && (
                          <p className="text-xs text-gray-400 line-through">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>
                        )}
                      </div>

                      {outOfStock ? (
                        <button
                          disabled
                          className="rounded-xl bg-gray-300 px-3 py-2 text-sm text-white"
                        >
                          Unavailable
                        </button>
                      ) : quantity > 0 ? (
                        <div className="flex items-center gap-3 rounded-xl border border-pink-200 bg-pink-50 px-3 py-2">
                          <button
                            onClick={() =>
                              handleQuantity(product, quantity - 1)
                            }
                            className="font-bold text-pink-600"
                          >
                            −
                          </button>

                          <span className="font-bold text-pink-700">
                            {quantity}
                          </span>

                          <button
                            onClick={() =>
                              handleQuantity(product, quantity + 1)
                            }
                            disabled={quantity >= Number(product.stock)}
                            className="font-bold text-pink-600 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="flex items-center gap-2 rounded-xl bg-pink-500 px-3 py-2.5 text-sm font-semibold text-white hover:bg-pink-600"
                        >
                          <LuShoppingCart size={16} />
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
