
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BackToHome from "../../components/Layout/BackToHome";
import {
  LuArrowRight,
  LuTrash2,
  LuShoppingCart,
  LuHeart,
} from "react-icons/lu";
import { toast } from "react-toastify";

import {
  getWishlist,
  removeFromWishlist,
  removeFromWishlistAPI,
} from "../services/wishlist";

import { addToCart } from "../services/cart";

// Check admin role
const isAdminUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.role?.toLowerCase() === "admin";
  } catch {
    return false;
  }
};

const getProductId = (product) =>
  String(product?._id || product?.id || product?.productId || "");

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  if (image.startsWith("/")) {
    return `http://localhost:5000${image}`;
  }

  return image;
};

function Wishlist() {
  const [isAdmin] = useState(() => isAdminUser());

  const [wishlist, setWishlist] = useState(() =>
    isAdminUser() ? [] : getWishlist()
  );

  const [removingId, setRemovingId] = useState("");

  useEffect(() => {
    if (isAdmin) return;

    const syncWishlist = () => {
      setWishlist(getWishlist());
    };

    window.addEventListener("wishlistUpdated", syncWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", syncWishlist);
    };
  }, [isAdmin]);

  const handleRemove = async (id, name) => {
    if (!id || removingId || isAdmin) return;

    setRemovingId(id);

    try {
      if (localStorage.getItem("token")) {
        const updatedWishlist = await removeFromWishlistAPI(id);

        const normalizedWishlist = updatedWishlist.map((product) => ({
          ...product,
          id: getProductId(product),
          image: getImageUrl(product.image),
        }));

        localStorage.setItem(
          "glowWishlist",
          JSON.stringify(normalizedWishlist)
        );

        window.dispatchEvent(new Event("wishlistUpdated"));
        setWishlist(normalizedWishlist);
      } else {
        removeFromWishlist(id);
        setWishlist(getWishlist());
      }

      toast.success(`${name} removed from wishlist`);
    } catch (error) {
      toast.error(error.message || "Unable to remove product");
    } finally {
      setRemovingId("");
    }
  };

  const handleAddToCart = (product) => {
    if (isAdmin) return;

    try {
      addToCart({
        ...product,
        id: getProductId(product),
        image: getImageUrl(product.image),
      });

      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Unable to add product to cart");
    }
  };

  return (
    <>
      {isAdmin ? (
        <main className="flex min-h-screen items-center justify-center bg-[#fffafd] px-4">
          <div className="max-w-md rounded-3xl border border-pink-100 bg-white p-8 text-center shadow-sm">
            <LuHeart
              size={45}
              className="mx-auto text-pink-500"
            />

            <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
              Access Restricted
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Wishlist is available for customer accounts only.
            </p>

            <Link
              to="/home"
              className="mt-6 inline-flex rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white hover:bg-pink-700"
            >
              Back to Store
            </Link>
          </div>
        </main>
      ) : (
        <main className="min-h-screen bg-[#fffafd] px-4 py-8 sm:px-8 lg:px-14">
          <BackToHome />

          <div className="mx-auto mt-6 max-w-6xl">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
                GLOW CART
              </p>

              <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                My Wishlist
                <LuHeart className="text-pink-600" fill="#db2777" />
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Your favourite beauty products, saved in one place.
              </p>
            </div>

            {wishlist.length === 0 ? (
              <div className="rounded-3xl border border-pink-100 bg-white px-5 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-pink-600">
                  <LuHeart size={35} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  Your wishlist is empty
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Save your favourite beauty products by tapping the heart icon.
                </p>

                <Link
                  to="/featured-products"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
                >
                  Explore Products <LuArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <>
                <p className="mb-5 text-sm text-gray-600">
                  {wishlist.length} saved{" "}
                  {wishlist.length === 1 ? "product" : "products"}
                </p>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {wishlist.map((product) => {
                    const productId = getProductId(product);

                    return (
                      <article
                        key={productId}
                        className="group overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100/60"
                      >
                        <div className="relative bg-[#fff7fa]">
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name || "Beauty product"}
                            className="h-40 w-full object-cover sm:h-56"
                          />

                          <button
                            type="button"
                            disabled={removingId === productId}
                            onClick={() =>
                              handleRemove(productId, product.name)
                            }
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-pink-600 shadow transition hover:bg-pink-600 hover:text-white disabled:opacity-50"
                          >
                            <LuTrash2 size={17} />
                          </button>
                        </div>

                        <div className="p-3 sm:p-4">
                          <h2 className="font-bold text-gray-900">
                            {product.name}
                          </h2>

                          <p className="mt-2 text-lg font-extrabold text-pink-600">
                            ₹{product.price}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-pink-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-pink-700 sm:text-sm"
                          >
                            <LuShoppingCart size={15} />
                            Add to Cart
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </main>
      )}
    </>
  );
}

export default Wishlist;
