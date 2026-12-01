
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LuShoppingCart,
  LuTrash2,
  LuPlus,
  LuMinus,
  LuArrowRight,
  LuPackage,
  LuSparkles,
} from "react-icons/lu";
import BackToHome from "../../components/Layout/BackToHome.jsx";
import {
  getCart,
  removeFromCart,
  updateCartQuantity,
} from "../services/cart";
import { toast } from "react-toastify";

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => getCart());

  useEffect(() => {
    const syncCart = () => setCart(getCart());

    window.addEventListener("cartUpdated", syncCart);

    return () => {
      window.removeEventListener("cartUpdated", syncCart);
    };
  }, []);

  const getItemId = (item) =>
    item.id || item._id || item.productId;

  const getSellingPrice = (item) => {
    if (item.isCombo) {
      return Number(item.price || item.finalPrice || 0);
    }

    if (item.sellingPrice !== undefined) {
      return Number(item.sellingPrice);
    }

    if (Number(item.discountPercentage) > 0) {
      return Number(
        item.discountPrice ||
          item.price -
            (item.price * item.discountPercentage) / 100
      );
    }

    return Number(item.price || 0);
  };

  const getOriginalPrice = (item) => {
    if (item.isCombo) {
      return Number(item.originalPrice || item.price || 0);
    }

    return Number(item.price || 0);
  };

  const increaseQuantity = (id, quantity) => {
    updateCartQuantity(id, quantity + 1);
    setCart(getCart());
  };

  const decreaseQuantity = (id, quantity) => {
    if (quantity <= 1) {
      toast.info("Use remove to delete this item.");
      return;
    }

    updateCartQuantity(id, quantity - 1);
    setCart(getCart());
  };

  const handleRemove = (id) => {
    removeFromCart(id);
    setCart(getCart());
    toast.success("Item removed from cart.");
  };

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) =>
      sum + getSellingPrice(item) * (Number(item.quantity) || 1),
    0
  );

  const totalSavings = cart.reduce(
    (sum, item) =>
      sum +
      Math.max(0, getOriginalPrice(item) - getSellingPrice(item)) *
        (Number(item.quantity) || 1),
    0
  );

  return (
    <main className="min-h-screen bg-[#fffafd] px-4 py-8 sm:px-8 lg:px-14">
      <BackToHome />

      <div className="mx-auto mt-6 max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
            GLOW CART
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            My Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your favourite beauty products, all in one place.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-pink-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-pink-600">
              <LuShoppingCart size={35} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Looks like you haven't added any beauty products yet.
            </p>

            <Link
              to="/featured-products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
            >
              Explore Products <LuArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {cart.map((item) => {
                const quantity = Number(item.quantity) || 1;
                const sellingPrice = getSellingPrice(item);
                const originalPrice = getOriginalPrice(item);
                const itemId = getItemId(item);
                const isCombo = Boolean(item.isCombo);
                const savings = Math.max(
                  0,
                  originalPrice - sellingPrice
                );

                const includedProducts = item.products || [];

                return (
                  <article
                    key={String(itemId)}
                    className="flex flex-col gap-4 rounded-2xl border border-pink-100 bg-white p-3 shadow-sm sm:flex-row sm:gap-5 sm:p-5"
                  >
                    <img
                      src={item.image || "/placeholder.png"}
                      alt={item.name}
                      className="h-36 w-full rounded-xl bg-pink-50 object-cover sm:h-36 sm:w-32"
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-bold text-gray-900 sm:text-lg">
                            {item.name}
                          </h2>

                          {isCombo && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-pink-600">
                              <LuSparkles size={12} />
                              Combo Deal
                            </span>
                          )}
                        </div>

                        {isCombo ? (
                          <div className="mt-3 rounded-xl bg-pink-50/70 p-3">
                            <p className="mb-2 flex items-center gap-1 text-xs font-bold text-gray-700">
                              <LuPackage size={14} />
                              What's included
                            </p>

                            {includedProducts.length > 0 ? (
                              <ul className="space-y-1">
                                {includedProducts.map((product, index) => (
                                  <li
                                    key={product.product || product._id || index}
                                    className="text-xs text-gray-600"
                                  >
                                    • {product.name || product.product?.name || "Combo product"}
                                    {Number(product.quantity) > 1 &&
                                      ` × ${product.quantity}`}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-gray-500">
                                Products included in this combo
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-gray-500">
                            Individual Product
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-pink-600">
                            ₹{sellingPrice.toFixed(2)}
                          </span>

                          {originalPrice > sellingPrice && (
                            <>
                              <span className="text-xs text-gray-400 line-through">
                                ₹{originalPrice.toFixed(2)}
                              </span>

                              <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-600">
                                Save ₹{savings.toFixed(2)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 rounded-full border border-pink-100 px-3 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              decreaseQuantity(itemId, quantity)
                            }
                            aria-label="Decrease quantity"
                            className="text-pink-600"
                          >
                            <LuMinus size={15} />
                          </button>

                          <span className="min-w-4 text-center text-sm font-bold">
                            {quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              increaseQuantity(itemId, quantity)
                            }
                            aria-label="Increase quantity"
                            className="text-pink-600"
                          >
                            <LuPlus size={15} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(itemId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                        >
                          <LuTrash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="hidden min-w-24 text-right sm:block">
                      <p className="font-extrabold text-gray-900">
                        ₹{(sellingPrice * quantity).toFixed(2)}
                      </p>

                      {originalPrice > sellingPrice && (
                        <p className="mt-1 text-xs text-gray-400 line-through">
                          ₹{(originalPrice * quantity).toFixed(2)}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-between border-t border-pink-50 pt-3 sm:hidden">
                      <span className="text-xs text-gray-500">
                        Item total
                      </span>
                      <span className="font-extrabold text-gray-900">
                        ₹{(sellingPrice * quantity).toFixed(2)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Total Items</span>
                  <span>{totalItems}</span>
                </div>

                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Delivery</span>
                  <span className="font-semibold text-green-600">
                    Free
                  </span>
                </div>

                {totalSavings > 0 && (
                  <div className="flex justify-between gap-3 text-green-600">
                    <span>Total Savings</span>
                    <span className="font-bold">
                      -₹{totalSavings.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="border-t border-dashed border-pink-200 pt-4">
                  <div className="flex justify-between gap-3 text-base font-extrabold text-gray-900">
                    <span>Total</span>
                    <span>₹{totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-pink-600 px-5 py-3 font-bold text-white transition hover:bg-pink-700"
              >
                Proceed to Checkout <LuArrowRight size={17} />
              </button>

              <Link
                to="/featured-products"
                className="mt-4 block text-center text-sm font-semibold text-pink-600 hover:text-pink-800"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
