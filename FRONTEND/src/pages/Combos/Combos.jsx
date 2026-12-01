
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuGift,
  LuSparkles,
  LuShoppingBag,
  LuArrowRight,
  LuMinus,
  LuPlus,
  LuLoaderCircle,
} from "react-icons/lu";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const getSellingPrice = (product) => {
  if (Number(product?.discountPrice) > 0) {
    return Number(product.discountPrice);
  }

  const price = Number(product?.price || 0);
  const discount = Number(product?.discountPercentage || 0);

  return price - (price * discount) / 100;
};

const Combos = () => {
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [selections, setSelections] = useState({});

  useEffect(() => {
    const fetchCombos = async () => {
      try {
        const response = await fetch(`${API_URL}/combos/active`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load combos");
        }

        setCombos(data.combos || []);
      } catch (error) {
        console.error("Combo fetch error:", error);
        toast.error(error.message || "Failed to load combos");
      } finally {
        setLoading(false);
      }
    };

    fetchCombos();
  }, []);

  const toggleProduct = (combo, product) => {
    const comboId = combo._id;
    const current = selections[comboId] || [];
    const productId = product._id;

    const exists = current.some(
      (item) => item.productId === productId
    );

    if (exists) {
      setSelections((prev) => ({
        ...prev,
        [comboId]: current.filter(
          (item) => item.productId !== productId
        ),
      }));
      return;
    }

    if (current.length >= Number(combo.maxSelection || 0)) {
      toast.info(
        `You can select maximum ${combo.maxSelection} products`
      );
      return;
    }

    setSelections((prev) => ({
      ...prev,
      [comboId]: [
        ...current,
        {
          productId,
          product,
          quantity: 1,
        },
      ],
    }));
  };

  const updateQuantity = (comboId, productId, change) => {
    setSelections((prev) => ({
      ...prev,
      [comboId]: (prev[comboId] || []).map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change),
            }
          : item
      ),
    }));
  };

  const getSelectedTotal = (comboId) => {
    return (selections[comboId] || []).reduce(
      (total, item) =>
        total + getSellingPrice(item.product) * item.quantity,
      0
    );
  };

  const addComboToCart = async (combo) => {
    const isCustomerSelection =
      combo.selectionMode === "customer";

    const isBuyFree =
      combo.offerType === "buy_x_get_y_free";

    const selected = selections[combo._id] || [];

    if (isCustomerSelection) {
      if (
        selected.length < Number(combo.minSelection || 1) ||
        selected.length > Number(combo.maxSelection || 1)
      ) {
        toast.error(
          `Please select ${combo.minSelection} to ${combo.maxSelection} products`
        );
        return;
      }
    }

    let products = [];

    if (isCustomerSelection) {
      products = selected.map((item) => ({
        product: item.product,
        quantity: item.quantity,
      }));
    } else {
      products = (combo.products || [])
        .filter((item) => item.product)
        .map((item) => ({
          product: item.product,
          quantity: Number(item.quantity || 1),
        }));
    }

    if (!products.length) {
      toast.error("No products available in this combo");
      return;
    }

    const originalTotal = products.reduce(
      (total, item) =>
        total + getSellingPrice(item.product) * item.quantity,
      0
    );

    const discount = Number(combo.discountPercentage || 0);

    const finalPrice = isCustomerSelection
      ? originalTotal - (originalTotal * discount) / 100
      : originalTotal - (originalTotal * discount) / 100;

    const cartItem = {
      _id: `combo-${combo._id}`,
      comboId: combo._id,
      name: combo.name,
      image: combo.image || "",
      price: finalPrice,
      originalPrice: originalTotal,
      discountPercentage: discount,
      quantity: 1,
      isCombo: true,
      offerType: combo.offerType,
      selectionMode: combo.selectionMode,
      products: products.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.image,
        price: getSellingPrice(item.product),
        quantity: item.quantity,
      })),
    };

    try {
      setAddingId(combo._id);

      const cart = JSON.parse(
        localStorage.getItem("glowCart") || "[]"
      );

      const existingIndex = cart.findIndex(
        (item) => item._id === cartItem._id
      );

      if (existingIndex >= 0) {
        cart[existingIndex].quantity += 1;
      } else {
        cart.push(cartItem);
      }

      localStorage.setItem("glowCart", JSON.stringify(cart));

      window.dispatchEvent(new Event("cartUpdated"));

      toast.success("Combo added to cart successfully!");

      setSelections((prev) => ({
        ...prev,
        [combo._id]: [],
      }));
    } catch (error) {
      console.error("Add combo error:", error);
      toast.error("Unable to add combo to cart");
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LuLoaderCircle className="animate-spin text-4xl text-[#d63384]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff9fc]">
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#ffe4ef] via-[#fff0f6] to-[#fff8fb] px-5 py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold uppercase tracking-widest text-[#d63384] shadow-sm">
          <LuSparkles />
          Special Beauty Offers
        </span>

        <h1 className="mt-5 text-4xl font-bold text-[#30232a] md:text-5xl">
          Beauty Combos
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 md:text-base">
          Discover your favourite beauty essentials together
          and enjoy exclusive combo savings.
        </p>
      </section>

      {/* Combos */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        {combos.length === 0 ? (
          <div className="rounded-3xl bg-white px-5 py-16 text-center shadow-sm">
            <LuGift className="mx-auto text-6xl text-pink-300" />

            <h2 className="mt-5 text-2xl font-bold text-gray-800">
              No Combos Available
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Exciting beauty offers are coming soon!
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#d63384] px-7 py-3 text-sm font-bold text-white"
            >
              Continue Shopping <LuArrowRight />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => {
              const selected = selections[combo._id] || [];
              const selectedTotal = getSelectedTotal(combo._id);

              const isCustomerSelection =
                combo.selectionMode === "customer";

              const isBuyFree =
                combo.offerType === "buy_x_get_y_free";

              const discount = Number(
                combo.discountPercentage || 0
              );

              const fixedProducts = (combo.products || [])
                .filter((item) => item.product);

              const originalTotal = fixedProducts.reduce(
                (total, item) =>
                  total +
                  getSellingPrice(item.product) *
                    Number(item.quantity || 1),
                0
              );

              const finalPrice =
                originalTotal - (originalTotal * discount) / 100;

              const customerFinalPrice =
                selectedTotal - (selectedTotal * discount) / 100;

              return (
                <article
                  key={combo._id}
                  className="overflow-hidden rounded-3xl border border-[#f3dce6] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Image */}
                  <div className="relative h-60 overflow-hidden bg-[#fff0f5]">
                    {combo.image ? (
                      <img
                        src={combo.image}
                        alt={combo.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <LuGift className="text-7xl text-pink-300" />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-[#d63384] px-4 py-2 text-xs font-bold text-white">
                      {isBuyFree
                        ? `BUY ${combo.buyQuantity} GET ${combo.freeQuantity} FREE`
                        : `${discount}% OFF`}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#d63384]">
                      <LuSparkles />
                      Exclusive Combo
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-[#30232a]">
                      {combo.name}
                    </h2>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                      {combo.description ||
                        "Discover this special beauty combo."}
                    </p>

                    {/* Products */}
                    <div className="mt-5 space-y-3">
                      <h3 className="text-sm font-bold text-gray-800">
                        {isCustomerSelection
                          ? "Choose Your Products"
                          : "Products Included"}
                      </h3>

                      {(isCustomerSelection
                        ? combo.availableProducts || []
                        : fixedProducts.map((item) => ({
                            product: item.product,
                            quantity: item.quantity,
                          }))
                      ).map((item, index) => {
                        const product = item.product;

                        if (!product) return null;

                        const isSelected = selected.some(
                          (selectedItem) =>
                            selectedItem.productId === product._id
                        );

                        return (
                          <div
                            key={product._id || index}
                            className="flex items-center gap-3 rounded-xl border border-pink-100 p-3"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-14 w-14 rounded-lg bg-pink-50 object-cover"
                            />

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-gray-800">
                                {product.name}
                              </p>

                              <p className="mt-1 text-xs text-[#d63384]">
                                ₹{getSellingPrice(product).toFixed(2)}
                              </p>
                            </div>

                            {isCustomerSelection && (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleProduct(combo, product)
                                }
                                className={`rounded-full px-4 py-2 text-xs font-bold ${
                                  isSelected
                                    ? "bg-pink-100 text-[#b83270]"
                                    : "bg-[#d63384] text-white"
                                }`}
                              >
                                {isSelected ? "Selected" : "Select"}
                              </button>
                            )}

                            {!isCustomerSelection && (
                              <span className="text-xs font-semibold text-gray-500">
                                ×{item.quantity || 1}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Customer selection quantity */}
                    {isCustomerSelection && (
                      <div className="mt-4 space-y-3">
                        {selected.map((item) => (
                          <div
                            key={item.productId}
                            className="flex items-center justify-between rounded-xl bg-[#fff6fa] p-3"
                          >
                            <span className="max-w-[55%] truncate text-xs font-medium">
                              {item.product.name}
                            </span>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    combo._id,
                                    item.productId,
                                    -1
                                  )
                                }
                                className="rounded-full bg-white p-2"
                              >
                                <LuMinus />
                              </button>

                              <span className="text-sm font-bold">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    combo._id,
                                    item.productId,
                                    1
                                  )
                                }
                                className="rounded-full bg-white p-2"
                              >
                                <LuPlus />
                              </button>
                            </div>
                          </div>
                        ))}

                        <p className="text-xs text-gray-500">
                          Selected {selected.length} /{" "}
                          {combo.maxSelection} products
                        </p>
                      </div>
                    )}

                    {/* Price */}
                    <div className="mt-6 border-t border-gray-100 pt-5">
                      {isBuyFree ? (
                        <p className="font-bold text-[#b83270]">
                          Buy {combo.buyQuantity} Get{" "}
                          {combo.freeQuantity} Free
                        </p>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400 line-through">
                              ₹
                              {(isCustomerSelection
                                ? selectedTotal
                                : originalTotal
                              ).toFixed(2)}
                            </p>

                            <p className="text-2xl font-bold text-[#30232a]">
                              ₹
                              {(isCustomerSelection
                                ? customerFinalPrice
                                : finalPrice
                              ).toFixed(2)}
                            </p>
                          </div>

                          <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                            {discount}% OFF
                          </span>
                        </div>
                      )}

                      {isCustomerSelection && (
                        <p className="mt-2 text-xs text-gray-500">
                          Choose {combo.minSelection} to{" "}
                          {combo.maxSelection} products.
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={addingId === combo._id}
                        onClick={() => addComboToCart(combo)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#d63384] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#b83270] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {addingId === combo._id ? (
                          <LuLoaderCircle className="animate-spin" />
                        ) : (
                          <LuShoppingBag />
                        )}

                        ADD COMBO TO CART
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Combos;
