
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LuTruck,
  LuArrowLeft,
  LuCircleCheck,
  LuCreditCard,
  LuLockKeyhole,
  LuMapPin,
  LuPackageCheck,
  LuShoppingBag,
} from "react-icons/lu";

const CART_KEY = "glowCart";
const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;
const COUPON_API_URL = `${import.meta.env.VITE_API_URL}/api/coupons/validate`;
const PAYMENT_API_URL = `${import.meta.env.VITE_API_URL}/api/payments/create-checkout-session`;
const ORDER_KEY = "glowOrders";

const emptyAddress = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function getProductImage(product) {
  return product.image || product.img || product.thumbnail || "";
}

function getQuantity(product) {
  const quantity = Number(product.quantity ?? product.qty ?? 1);
  return Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
}

function getSellingPrice(product) {
  const originalPrice = Number(product.price || 0);
  const discountPercentage = Number(product.discountPercentage || 0);
  const discountPrice = Number(product.discountPrice || 0);

  if (discountPercentage > 0) {
    return Number(
      (
        discountPrice > 0
          ? discountPrice
          : originalPrice - (originalPrice * discountPercentage) / 100
      ).toFixed(2)
    );
  }

  return originalPrice;
}

function Checkout() {
  const navigate = useNavigate();

  const [cart] = useState(readCart);
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placingOrder, setPlacingOrder] = useState(false);

  // Coupon states
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);

  // Subtotal
  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, product) =>
          total + getSellingPrice(product) * getQuantity(product),
        0
      ),
    [cart]
  );

  // Delivery and total
  const deliveryCharge = subtotal === 0 || subtotal >= 999 ? 0 : 49;

  const total = Math.max(
    0,
    subtotal - discountAmount + deliveryCharge
  );

  // Address input handler
  const handleChange = (event) => {
    const { name, value } = event.target;

    setAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Apply coupon
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }

    if (appliedCoupon) {
      toast.info("Remove the current coupon before applying another.");
      return;
    }

    if (subtotal <= 0) {
      toast.error("Please check your cart.");
      return;
    }

    setCouponLoading(true);

    try {
      const response = await fetch(COUPON_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: couponCode.trim(),
          subtotal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid coupon.");
      }

      setAppliedCoupon(data.coupon);
      setDiscountAmount(Number(data.discountAmount));

      toast.success("Coupon applied successfully!");
    } catch (error) {
      toast.error(error.message || "Unable to apply coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  // Remove coupon
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode("");

    toast.info("Coupon removed.");
  };

  // Place order
 
const handlePlaceOrder = async (event) => {
  event.preventDefault();

  if (placingOrder) return;

  if (!cart.length) {
    toast.error("Your cart is empty.");
    navigate("/cart");
    return;
  }

  if (subtotal <= 0) {
    toast.error("Please check your cart prices.");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
    toast.error("Enter a valid 10-digit Indian mobile number.");
    return;
  }

  if (!/^[1-9]\d{5}$/.test(address.pincode.trim())) {
    toast.error("Enter a valid 6-digit pincode.");
    return;
  }

  if (
    !address.fullName.trim() ||
    !address.address.trim() ||
    !address.city.trim() ||
    !address.state.trim() ||
    !address.email.trim()
  ) {
    toast.error("Please fill in all required delivery details.");
    return;
  }

  setPlacingOrder(true);

  try {
    const token = localStorage.getItem("token");

    const orderPayload = {
      items: cart.map((product) => ({
        product:
          product._id || product.id || product.productId,
        quantity: getQuantity(product),
      })),

      address: {
        fullName: address.fullName.trim(),
        phone: address.phone.trim(),
        email: address.email.trim(),
        addressLine: [
          address.address.trim(),
          address.landmark.trim(),
        ]
          .filter(Boolean)
          .join(", "),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
      },

      couponCode: appliedCoupon?.code || "",
    };

    // ONLINE PAYMENT - Stripe Checkout
    if (paymentMethod === "online") {
      const response = await fetch(PAYMENT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to start online payment."
        );
      }

      if (!data.url) {
        throw new Error("Stripe payment URL was not returned.");
      }

      // Cart is NOT cleared here.
      // Payment confirmation will be handled after Stripe redirect.
      window.location.assign(data.url);
      return;
    }

    // CASH ON DELIVERY - Existing checkout
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        ...orderPayload,
        paymentMethod: "COD",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to place order.");
    }

    if (!data.order) {
      throw new Error("Order was not returned by the server.");
    }

    const savedOrder = {
      ...data.order,

      items: data.order.items.map((item, index) => ({
        ...item,
        id:
          item.product ||
          cart[index]?._id ||
          cart[index]?.id,
        image:
          item.image ||
          getProductImage(cart[index] || {}),
      })),

      address: {
        ...data.order.address,
        address: data.order.address?.addressLine || address.address,
        email: address.email,
        landmark: address.landmark,
      },
    };

    const existingOrders = JSON.parse(
      localStorage.getItem(ORDER_KEY) || "[]"
    );

    localStorage.setItem(
      ORDER_KEY,
      JSON.stringify([
        savedOrder,
        ...(Array.isArray(existingOrders) ? existingOrders : []),
      ])
    );

    localStorage.setItem(
      "glowLastOrder",
      JSON.stringify(savedOrder)
    );

    localStorage.setItem(CART_KEY, "[]");

    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("ordersUpdated"));

    toast.success("Order placed successfully!");
    navigate("/order-success");
  } catch (error) {
    toast.error(error.message || "Unable to place your order.");
  } finally {
    setPlacingOrder(false);
  }
};

  // Empty cart
  if (!cart.length) {
    return (
      <main className="min-h-[70vh] bg-white px-4 py-20 text-center">
        <LuShoppingBag className="mx-auto mb-4 h-14 w-14 text-pink-300" />

        <h1 className="text-2xl font-bold text-gray-900">
          Your cart is empty
        </h1>

        <p className="mt-2 text-gray-500">
          Add your favourite beauty products before checkout.
        </p>

        <Link
          to="/home"
          className="mt-6 inline-flex rounded-full bg-pink-600 px-7 py-3 font-semibold text-white transition hover:bg-pink-700"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-pink-50/50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-pink-600"
        >
          <LuArrowLeft size={18} />
          Back to cart
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-600">
              Glow Cart
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              Checkout
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Just a few details, and your beauty favourites are on their way.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-pink-100 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
            <LuLockKeyhole size={16} className="text-pink-600" />
            Secure checkout
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_390px]">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            {/* Delivery Details */}
            <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
                  <LuMapPin size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Delivery Details
                  </h2>

                  <p className="text-sm text-gray-500">
                    No account required. Enter where we should deliver.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="fullName"
                    value={address.fullName}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="phone"
                    value={address.phone}
                    onChange={handleChange}
                    required
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={address.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    House No. / Street / Area{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="address"
                    value={address.address}
                    onChange={handleChange}
                    required
                    maxLength={200}
                    autoComplete="street-address"
                    placeholder="House number, street and area"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Landmark (optional)
                  </label>

                  <input
                    name="landmark"
                    value={address.landmark}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Nearby landmark"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    City <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="city"
                    value={address.city}
                    onChange={handleChange}
                    required
                    autoComplete="address-level2"
                    placeholder="City"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    State <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="state"
                    value={address.state}
                    onChange={handleChange}
                    required
                    autoComplete="address-level1"
                    placeholder="State"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Pincode <span className="text-red-500">*</span>
                  </label>

                  <input
                    name="pincode"
                    value={address.pincode}
                    onChange={handleChange}
                    required
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder="6-digit pincode"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
                  <LuCreditCard size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Payment Method
                  </h2>

                  <p className="text-sm text-gray-500">
                    Choose how you want to pay.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    paymentMethod === "cod"
                      ? "border-pink-400 bg-pink-50"
                      : "border-gray-200 hover:border-pink-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="mt-1 accent-pink-600"
                  />

                  <LuTruck
                    className="mt-0.5 text-pink-600"
                    size={22}
                  />

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Pay when your order arrives.
                    </p>
                  </div>

                  <LuCircleCheck
                    size={20}
                    className={
                      paymentMethod === "cod"
                        ? "text-pink-600"
                        : "text-gray-300"
                    }
                  />
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    paymentMethod === "online"
                      ? "border-pink-400 bg-pink-50"
                      : "border-gray-200 hover:border-pink-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="mt-1 accent-pink-600"
                  />

                  <LuCreditCard
                    className="mt-0.5 text-pink-600"
                    size={22}
                  />

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Online Payment
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                     Pay securely through Stripe Checkout using the payment methods enabled for your account.
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      Gateway integration required
                    </span>
                  </div>

                  <LuCircleCheck
                    size={20}
                    className={
                      paymentMethod === "online"
                        ? "text-pink-600"
                        : "text-gray-300"
                    }
                  />
                </label>
              </div>
            </section>

            <button
              type="submit"
              disabled={placingOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-4 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LuPackageCheck size={20} />

              {placingOrder
                ? "Placing Order..."
                : paymentMethod === "cod"
                  ? `Place Order · ₹${total.toFixed(2)}`
                  : "Continue to Online Payment"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Your order is securely saved with Glow Cart.
            </p>
          </form>

          {/* Order Summary */}
          <aside className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-gray-900">
              <LuShoppingBag className="text-pink-600" size={22} />
              Order Summary
            </h2>

            {/* Coupon Section */}
            <div className="mb-5 rounded-xl border border-pink-100 bg-pink-50/60 p-4">
              <h3 className="mb-3 font-semibold text-gray-800">
                Apply Coupon Code
              </h3>

              {!appliedCoupon ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(event) =>
                      setCouponCode(event.target.value.toUpperCase())
                    }
                    placeholder="Enter coupon code"
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-pink-400"
                  />

                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                    className="rounded-lg bg-pink-600 px-4 py-2 font-semibold text-white hover:bg-pink-700 disabled:opacity-60"
                  >
                    {couponLoading ? "Applying..." : "Apply"}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-green-700">
                      {appliedCoupon.code} applied
                    </p>

                    <p className="text-xs text-gray-500">
                      You saved ₹{discountAmount.toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-sm font-semibold text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Cart Products */}
            <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
              {cart.map((product, index) => (
                <div
                  key={product.id ?? product._id ?? product.name ?? index}
                  className="flex gap-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-pink-50">
                    {getProductImage(product) ? (
                      <img
                        src={getProductImage(product)}
                        alt={product.name || "Beauty product"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-pink-300">
                        <LuShoppingBag size={25} />
                      </div>
                    )}

                    <span className="absolute -right-0.5 -top-0.5 rounded-full bg-pink-600 px-2 py-0.5 text-xs font-bold text-white">
                      {getQuantity(product)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-semibold text-gray-800">
                      {product.name || "Beauty Product"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Qty: {getQuantity(product)}
                    </p>

                    <p className="mt-1 font-bold text-pink-600">
                      ₹
                      {(
                        getSellingPrice(product) * getQuantity(product)
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-dashed border-gray-200" />

            {/* Price Breakdown */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3 text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Delivery</span>

                <span
                  className={
                    deliveryCharge === 0
                      ? "font-semibold text-green-600"
                      : ""
                  }
                >
                  {deliveryCharge === 0
                    ? "FREE"
                    : `₹${deliveryCharge.toFixed(2)}`}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between gap-3 font-medium text-green-600">
                  <span>Coupon Discount</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              {subtotal > 0 && subtotal < 999 && (
                <p className="rounded-lg bg-pink-50 p-3 text-xs text-pink-700">
                  Add ₹{(999 - subtotal).toFixed(2)} more for free delivery.
                </p>
              )}

              <div className="border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-2xl font-extrabold text-pink-600">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-xl bg-pink-50 p-4">
              <div className="flex gap-2 text-sm text-gray-700">
                <LuTruck
                  size={18}
                  className="shrink-0 text-pink-600"
                />
                <span>Delivery details confirmed at checkout</span>
              </div>

              <div className="flex gap-2 text-sm text-gray-700">
                <LuLockKeyhole
                  size={18}
                  className="shrink-0 text-pink-600"
                />
                <span>Guest checkout — no login required</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;
