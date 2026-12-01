
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuPackage,
  LuShoppingBag,
  LuCalendarDays,
  LuCreditCard,
  LuMapPin,
  LuArrowRight,
  LuClipboardList,
  LuRefreshCw,
  LuTruck,
  LuCircleCheck,
  LuClock,
 LuCircleX,
  LuLayers,
} from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

function readOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem("glowOrders") || "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

const normalizeStatus = (status) =>
  String(status || "Placed").trim().toLowerCase();

const getStatusLabel = (status) => {
  const value = normalizeStatus(status);

  if (value === "processing" || value === "placed" || value === "pending") {
    return "Pending";
  }

  if (value === "shipped") return "Shipped";
  if (value === "delivered") return "Delivered";
  if (value === "cancelled" || value === "canceled") return "Cancelled";

  return status || "Pending";
};

const statusStyle = (status) => {
  const value = normalizeStatus(status);

  if (value === "delivered") {
    return "bg-green-50 text-green-700 border-green-200";
  }

  if (value === "cancelled" || value === "canceled") {
    return "bg-red-50 text-red-600 border-red-200";
  }

  if (value === "shipped") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  return "bg-pink-50 text-pink-700 border-pink-200";
};

const tabs = [
  { label: "All Orders", value: "all", icon: LuLayers },
  { label: "Pending", value: "pending", icon: LuClock },
  { label: "Shipped", value: "shipped", icon: LuTruck },
  { label: "Delivered", value: "delivered", icon: LuCircleCheck },
  { label: "Cancelled", value: "cancelled", icon: LuCircleX },
];

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
const fetchOrders = useCallback(async () => {
  const token = localStorage.getItem("token");

  setError("");

  // Check logged-in user role
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  // Admin cannot access customer My Orders page
  if (user?.role?.toLowerCase() === "admin") {
    setOrders([]);
    setLoading(false);
    setError("My Orders is available for customer accounts only.");
    return;
  }

  // Guest orders from localStorage
  if (!token) {
    setOrders(readOrders());
    setLoading(false);
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(`${API_URL}/my-orders`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch your orders.");
    }

    setOrders(Array.isArray(data.orders) ? data.orders : []);
  } catch (err) {
    console.error("My Orders Error:", err);
    setError(err.message || "Something went wrong.");
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    fetchOrders();

    const refreshOrders = () => fetchOrders();

    window.addEventListener("ordersUpdated", refreshOrders);
    window.addEventListener("storage", refreshOrders);

    return () => {
      window.removeEventListener("ordersUpdated", refreshOrders);
      window.removeEventListener("storage", refreshOrders);
    };
  }, [fetchOrders]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getOrderCount = (tab) => {
    if (tab === "all") return orders.length;

    return orders.filter((order) => {
      const status = normalizeStatus(order.orderStatus);

      if (tab === "pending") {
        return ["processing", "placed", "pending"].includes(status);
      }

      if (tab === "cancelled") {
        return ["cancelled", "canceled"].includes(status);
      }

      return status === tab;
    }).length;
  };

  const filteredOrders = useMemo(() => {
    if (activeTab === "all") return orders;

    return orders.filter((order) => {
      const status = normalizeStatus(order.orderStatus);

      if (activeTab === "pending") {
        return ["processing", "placed", "pending"].includes(status);
      }

      if (activeTab === "cancelled") {
        return ["cancelled", "canceled"].includes(status);
      }

      return status === activeTab;
    });
  }, [orders, activeTab]);

  const getAddress = (address) => {
    if (!address) return "Address unavailable";

    return [
      address.fullName,
      address.addressLine || address.address,
      address.city,
      address.state,
      address.pincode ? `- ${address.pincode}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  };

  return (
    <main className="min-h-screen bg-[#fffafd] px-4 py-8 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
            GLOW CART
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Track your orders and manage your beauty purchases.
          </p>
        </div>

        {/* Order Summary */}
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
              <LuClipboardList size={24} />
            </div>

            <div>
              <p className="font-bold text-gray-900">
                Your order history
              </p>
              <p className="text-sm text-gray-500">
                {orders.length} {orders.length === 1 ? "order" : "orders"} placed
              </p>
            </div>
          </div>

          <LuPackage className="text-pink-300" size={30} />
        </div>

        {/* Loading */}
        {loading ? (
          <section className="rounded-3xl border border-pink-100 bg-white px-5 py-16 text-center shadow-sm">
            <LuRefreshCw size={32} className="mx-auto animate-spin text-pink-600" />
            <p className="mt-4 font-semibold text-gray-700">
              Loading your orders...
            </p>
          </section>
        ) : error ? (
          <section className="rounded-3xl border border-pink-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500">
              <LuPackage size={36} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Unable to load orders
            </h2>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              onClick={fetchOrders}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-600 px-6 py-3 font-bold text-white transition hover:bg-pink-700"
            >
              <LuRefreshCw size={16} />
              Try Again
            </button>
          </section>
        ) : (
          <>
            {/* Status Filters */}
            <div className="mb-6 overflow-x-auto">
              <div className="flex min-w-max gap-2 rounded-2xl border border-pink-100 bg-white p-2 shadow-sm">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.value;

                  return (
                    <button
                      key={tab.value}
                      onClick={() => setActiveTab(tab.value)}
                      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? "bg-pink-600 text-white shadow-sm"
                          : "text-gray-600 hover:bg-pink-50 hover:text-pink-600"
                      }`}
                    >
                      <Icon size={17} />
                      {tab.label}

                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-pink-50 text-pink-600"
                        }`}
                      >
                        {getOrderCount(tab.value)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Empty Orders */}
            {orders.length === 0 ? (
              <section className="rounded-3xl border border-pink-100 bg-white px-5 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-pink-600">
                  <LuShoppingBag size={36} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  No orders yet
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Your placed orders will appear here. Explore Glow Cart
                  and find your favourite beauty products.
                </p>

                <Link
                  to="/featured-products"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-600 px-6 py-3 font-bold text-white transition hover:bg-pink-700"
                >
                  Start Shopping <LuArrowRight size={17} />
                </Link>
              </section>
            ) : filteredOrders.length === 0 ? (
              <section className="rounded-3xl border border-pink-100 bg-white px-5 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-pink-600">
                  <LuPackage size={36} />
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  No {activeTab === "pending" ? "pending" : activeTab} orders
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Orders with this status will appear here.
                </p>

                <button
                  onClick={() => setActiveTab("all")}
                  className="mt-5 rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white hover:bg-pink-700"
                >
                  View All Orders
                </button>
              </section>
            ) : (
              /* Orders List */
              <div className="space-y-5">
                {filteredOrders.map((order, index) => {
                  const hasDetails =
                    Boolean(localStorage.getItem("token")) && Boolean(order._id);

                  const detailsUrl = hasDetails
                    ? `/my-orders/${order._id}`
                    : null;

                  const items = Array.isArray(order.items) ? order.items : [];

                  return (
                    <article
                      key={order._id || order.orderId || index}
                      className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md"
                    >
                      {/* Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-100 bg-[#fff3f8] p-4 sm:px-5">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Order ID
                          </p>
                          <p className="mt-1 break-all text-sm font-bold text-gray-900">
                            {order.orderId || "Order ID unavailable"}
                          </p>
                        </div>

                        <div>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <LuCalendarDays size={14} />
                            Order Date
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyle(order.orderStatus)}`}
                        >
                          {getStatusLabel(order.orderStatus)}
                        </span>
                      </div>

                      <div className="space-y-4 p-4 sm:p-5">

                        {/* Products */}
                        {items.map((item, itemIndex) => (
                          <div
                            key={item._id || item.product || itemIndex}
                            className="flex items-center gap-3"
                          >
                            {/* Clickable Product Image */}
                            {detailsUrl ? (
                              <Link
                                to={detailsUrl}
                                aria-label={`View order details for ${item.name || "product"}`}
                                className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-pink-100 bg-pink-50 transition hover:border-pink-400"
                              >
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name || "Product"}
                                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-pink-300">
                                    <LuShoppingBag size={28} />
                                  </div>
                                )}
                              </Link>
                            ) : (
                              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-pink-100 bg-pink-50">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name || "Product"}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <LuShoppingBag size={28} className="text-pink-300" />
                                )}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900">
                                {item.name || "Beauty Product"}
                              </p>

                              <p className="mt-1 text-sm text-gray-500">
                                Qty: {item.quantity || 1}
                              </p>

                              {detailsUrl && (
                                <Link
                                  to={detailsUrl}
                                  className="mt-1 inline-block text-xs font-semibold text-pink-600 hover:text-pink-800"
                                >
                                  View order details
                                </Link>
                              )}
                            </div>

                            <p className="shrink-0 text-sm font-bold text-gray-900">
                              ₹{(
                                Number(item.price || 0) *
                                Number(item.quantity || 1)
                              ).toFixed(2)}
                            </p>
                          </div>
                        ))}

                        {/* Payment and Address */}
                        <div className="grid grid-cols-1 gap-4 border-t border-dashed border-pink-200 pt-4 sm:grid-cols-2">
                          <div>
                            <p className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                              <LuCreditCard size={17} className="text-pink-600" />
                              Payment
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                              {order.paymentMethod || "Not specified"}
                              {order.paymentStatus
                                ? ` · ${order.paymentStatus}`
                                : ""}
                            </p>
                          </div>

                          <div>
                            <p className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                              <LuMapPin size={17} className="text-pink-600" />
                              Delivery Address
                            </p>

                            <p className="mt-1 text-sm leading-5 text-gray-500">
                              {getAddress(order.address)}
                            </p>
                          </div>
                        </div>

                        {/* Price Details */}
                        <div className="space-y-2 border-t border-pink-100 pt-4">
                          <div className="flex justify-between text-sm text-gray-500">
                            <span>Subtotal</span>
                            <span>₹{Number(order.subtotal || 0).toFixed(2)}</span>
                          </div>

                          <div className="flex justify-between text-sm text-gray-500">
                            <span>Discount</span>
                            <span className="text-green-600">
                              -₹{Number(order.discountAmount || 0).toFixed(2)}
                            </span>
                          </div>

                          <div className="flex justify-between text-sm text-gray-500">
                            <span>Delivery Charge</span>
                            <span>₹{Number(order.deliveryCharge || 0).toFixed(2)}</span>
                          </div>

                          <div className="flex items-center justify-between gap-3 border-t border-pink-100 pt-3">
                            <span className="font-semibold text-gray-700">
                              Total Amount
                            </span>

                            <span className="text-xl font-extrabold text-pink-600">
                              ₹{Number(order.total || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* View Details */}
                        {detailsUrl && (
                          <div className="border-t border-pink-100 pt-4">
                            <Link
                              to={detailsUrl}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-pink-700"
                            >
                              View Order Details
                              <LuArrowRight size={17} />
                            </Link>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Continue Shopping */}
        <div className="mt-8 text-center">
          <Link
            to="/home"
            className="inline-flex items-center gap-2 font-semibold text-pink-600 transition hover:text-pink-800"
          >
            <LuArrowRight size={17} className="rotate-180" />
            Continue Shopping
          </Link>
        </div>

        <p className="mt-6 text-center text-xs leading-5 text-gray-400">
          Logged-in orders are synced with your account. Guest orders
          are stored only in this browser.
        </p>
      </div>
    </main>
  );
}

export default MyOrders;
