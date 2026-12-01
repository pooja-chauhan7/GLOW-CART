
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuGift, LuSparkles } from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api/combos/active`;

const getSellingPrice = (product) => {
  if (Number(product.discountPrice) > 0) {
    return Number(product.discountPrice);
  }

  const price = Number(product.price || 0);
  const discount = Number(product.discountPercentage || 0);

  return price - (price * discount) / 100;
};

const HomeCombos = () => {
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCombos = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load combos");
        }

        setCombos(data.combos || []);
      } catch (error) {
        console.error("Combo fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCombos();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl bg-pink-50"
          />
        ))}
      </div>
    );
  }

  if (!combos.length) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center">
        <LuGift className="mx-auto text-4xl text-pink-400" />
        <p className="mt-3 font-medium text-gray-700">
          Exciting combo offers are coming soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {combos.slice(0, 6).map((combo) => {
        const selectedProducts = combo.products || [];

        const originalTotal = selectedProducts.reduce(
          (total, item) => {
            const product = item.product;

            if (!product) return total;

            return (
              total +
              getSellingPrice(product) *
                (combo.selectionMode === "admin"
                  ? Number(item.quantity || 1)
                  : 0)
            );
          },
          0
        );

        const discountPercentage = Number(
          combo.discountPercentage || 0
        );

        const savings =
          (originalTotal * discountPercentage) / 100;

        const finalPrice = originalTotal - savings;

        const isCustomerSelection =
          combo.selectionMode === "customer";

        const isBuyFree =
          combo.offerType === "buy_x_get_y_free";

        return (
          <article
            key={combo._id}
            className="group overflow-hidden rounded-2xl border border-[#f3dce6] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-56 overflow-hidden bg-[#fff0f5]">
              {combo.image ? (
                <img
                  src={combo.image}
                  alt={combo.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <LuGift className="text-6xl text-pink-300" />
                </div>
              )}

              <span className="absolute left-4 top-4 rounded-full bg-[#d63384] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white">
                {isBuyFree
                  ? `Buy ${combo.buyQuantity} Get ${combo.freeQuantity} Free`
                  : `${discountPercentage}% OFF`}
              </span>
            </div>

            <div className="p-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d63384]">
                <LuSparkles />
                Exclusive Combo
              </div>

              <h3 className="text-xl font-semibold text-[#30232a]">
                {combo.name}
              </h3>

              <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                {combo.description || "Discover this special beauty combo."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {selectedProducts.slice(0, 3).map((item, index) => (
                  <span
                    key={item.product?._id || index}
                    className="rounded-full bg-[#fff0f5] px-3 py-1 text-xs text-[#a92d68]"
                  >
                    {item.product?.name || "Beauty Product"}
                  </span>
                ))}

                {selectedProducts.length > 3 && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                    +{selectedProducts.length - 3} more
                  </span>
                )}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                {isBuyFree ? (
                  <p className="font-semibold text-[#b83270]">
                    Special Buy X Get Y Free Offer
                  </p>
                ) : isCustomerSelection ? (
                  <p className="text-sm font-semibold text-[#b83270]">
                    Choose {combo.minSelection}–{combo.maxSelection} products
                    to build your combo
                  </p>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-400 line-through">
                        ₹{originalTotal.toFixed(2)}
                      </p>
                      <p className="text-2xl font-bold text-[#30232a]">
                        ₹{finalPrice.toFixed(2)}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                      Save ₹{savings.toFixed(2)}
                    </span>
                  </div>
                )}

                <Link
                  to="/combos"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#d63384] px-5 py-3 text-xs font-bold tracking-wider text-white transition hover:bg-[#b83270]"
                >
                  EXPLORE COMBO
                  <LuArrowRight />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default HomeCombos;
