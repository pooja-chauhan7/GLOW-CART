
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuPackage,
  LuMapPin,
  LuCreditCard,
  LuCalendarDays,
  LuShoppingBag,
  LuLoaderCircle,
  LuCheck,
  LuClock,
  LuTruck,
  LuCircleX,
 LuCircleCheck,
  LuSparkles,
} from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

const trackingSteps = [
  {
    status: "Placed",
    title: "Order Placed",
    description: "Your order has been successfully received.",
    icon: LuShoppingBag,
  },
  {
    status: "Processing",
    title: "Processing",
    description: "We are preparing your beauty products.",
    icon: LuPackage,
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order is on its way.",
    icon: LuTruck,
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has been delivered successfully.",
    icon: LuCircleCheck,
  },
];

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusLabel(status) {
  const value = String(status || "Placed").toLowerCase();

  if (["processing", "pending", "placed"].includes(value)) {
    return "Pending";
  }

  if (value === "shipped") return "Shipped";
  if (value === "delivered") return "Delivered";
  if (["cancelled", "canceled"].includes(value)) return "Cancelled";

  return status || "Placed";
}

function getStatusStyle(status) {
  const value = String(status || "").toLowerCase();

  if (value === "delivered") {
    return "bg-green-50 text-green-700 border-green-200";
  }

  if (["cancelled", "canceled"].includes(value)) {
    return "bg-red-50 text-red-600 border-red-200";
  }

  if (value === "shipped") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  return "bg-pink-50 text-pink-700 border-pink-200";
}

function OrderTracking({ status }) {
  const currentStatus = String(status || "Placed").toLowerCase();

  const isCancelled = ["cancelled", "canceled"].includes(currentStatus);

  if (isCancelled) {
    return (
      <div className="my-7 rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-red-100 p-3 text-red-600">
            <LuCircleX size={27} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-red-700">
              Order Cancelled
            </h2>
            <p className="mt-1 text-sm leading-6 text-red-600">
              This order has been cancelled. It will not proceed to delivery.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const activeIndex = trackingSteps.findIndex(
    (step) => step.status.toLowerCase() === currentStatus
  );

  const currentIndex = activeIndex === -1 ? 0 : activeIndex;

  return (
    <div className="my-7 rounded-2xl border border-pink-100 bg-white p-5 sm:p-6">
      <div className="mb-7 flex items-center gap-3">
        <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
          <LuTruck size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Track Your Order
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Follow your order journey with Glow Cart.
          </p>
        </div>
      </div>

      <div>
        {trackingSteps.map((step, index) => {
          const Icon = step.icon;
          const completed = index <= currentIndex;
          const active = index === currentIndex;
          const isLast = index === trackingSteps.length - 1;

          return (
            <div key={step.status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    completed
                      ? "border-pink-600 bg-pink-600 text-white"
                      : "border-gray-200 bg-gray-50 text-gray-400"
                  }`}
                >
                  {completed ? <Icon size={20} /> : <LuClock size={19} />}
                </div>

                {!isLast && (
                  <div
                    className={`h-12 w-1 ${
                      index < currentIndex
                        ? "bg-pink-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>

              <div className="pb-8">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`font-bold ${
                      completed ? "text-pink-700" : "text-gray-400"
                    }`}
                  >
                    {step.title}
                  </h3>

                  {active && (
                    <span className="rounded-full bg-pink-100 px-2.5 py-1 text-[10px] font-bold text-pink-700">
                      CURRENT STATUS
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, children }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-pink-100 bg-white p-4 sm:p-5">
      <div className="h-fit rounded-xl bg-pink-100 p-3 text-pink-600">
        <Icon size={21} />
      </div>

      <div className="min-w-0">
        <h3 className="font-bold text-gray-900">{title}</h3>
        <div className="mt-2 space-y-1 text-sm leading-6 text-gray-500">
          {children}
        </div>
      </div>
    </div>
  );
}

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login to view order details.");
          return;
        }

        const response = await fetch(`${API_URL}/my-orders/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch order details."
          );
        }

        setOrder(data.order);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 bg-[#fffafd]">
        <LuLoaderCircle className="animate-spin text-pink-500" size={38} />
        <p className="font-medium text-gray-500">
          Loading your order details...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fffafd] px-4 text-center">
        <div className="rounded-full bg-pink-100 p-5 text-pink-500">
          <LuPackage size={40} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-gray-900">
          Order Not Found
        </h2>

        <p className="mt-2 max-w-sm text-sm text-gray-500">
          {error || "We could not find this order."}
        </p>

        <Link
          to="/my-orders"
          className="mt-5 rounded-full bg-pink-600 px-6 py-3 font-bold text-white transition hover:bg-pink-700"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const address = order.address || {};
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <main className="min-h-screen bg-[#fffafd] px-4 py-8 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-5xl">

        {/* Back Navigation */}
        <Link
          to="/my-orders"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-gray-600 transition hover:text-pink-600"
        >
          <LuArrowLeft size={18} />
          Back to My Orders
        </Link>

        {/* Page Heading */}
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[3px] text-pink-600">
            GLOW CART
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            Order Details
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your order information and delivery updates.
          </p>
        </div>

        {/* Order Main Card */}
        <section className="overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm">

          {/* Order Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-pink-100 bg-[#fff3f8] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Order ID
              </p>

              <h2 className="mt-1 break-all text-xl font-extrabold text-gray-900">
                {order.orderId || order._id}
              </h2>

              <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                <LuCalendarDays size={15} />
                {formatDate(order.createdAt)}
              </p>
            </div>

            <span
              className={`w-fit rounded-full border px-4 py-2 text-sm font-bold ${getStatusStyle(order.orderStatus)}`}
            >
              {getStatusLabel(order.orderStatus)}
            </span>
          </div>

          <div className="p-4 sm:p-6">

            {/* Tracking */}
            <OrderTracking status={order.orderStatus} />

            {/* Information Cards */}
            <div className="grid grid-cols-1 gap-4 border-b border-pink-100 pb-6 sm:grid-cols-2">

              <InfoCard icon={LuCreditCard} title="Payment Information">
                <p>
                  Method:{" "}
                  <span className="font-semibold text-gray-700">
                    {order.paymentMethod || "COD"}
                  </span>
                </p>

                <p>
                  Status:{" "}
                  <span className="font-semibold text-gray-700">
                    {order.paymentStatus || "Pending"}
                  </span>
                </p>
              </InfoCard>

              <InfoCard icon={LuMapPin} title="Delivery Address">
                {address.fullName && (
                  <p className="font-semibold text-gray-800">
                    {address.fullName}
                  </p>
                )}

                <p>{address.addressLine || address.address}</p>

                <p>
                  {[address.city, address.state, address.pincode]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {address.phone && <p>Phone: {address.phone}</p>}
                {address.email && <p>Email: {address.email}</p>}
              </InfoCard>
            </div>

            {/* Ordered Products */}
            <div className="border-b border-pink-100 py-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
                  <LuShoppingBag size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Ordered Products
                  </h2>
                  <p className="text-xs text-gray-500">
                    {items.length} {items.length === 1 ? "item" : "items"} in this order
                  </p>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No product details available.
                </p>
              ) : (
                <div className="space-y-5">
                  {items.map((item, index) => (
                    <div
                      key={item._id || index}
                      className="flex items-center gap-3 sm:gap-4"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-pink-100 bg-pink-50 sm:h-24 sm:w-24">
                        <img
                          src={item.image || "/placeholder.png"}
                          alt={item.name || "Product"}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-gray-900">
                          {item.name || "Beauty Product"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Quantity: {item.quantity || 1}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-pink-600">
                          {formatPrice(item.price)} each
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-bold text-gray-900 sm:text-base">
                        {formatPrice(
                          Number(item.price || 0) *
                          Number(item.quantity || 1)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Price Summary */}
            <div className="ml-auto max-w-sm pt-6">
              <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                <LuCreditCard className="text-pink-600" size={19} />
                Price Details
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>

                {Number(order.discountAmount) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>
                      Discount{" "}
                      {order.couponCode ? `(${order.couponCode})` : ""}
                    </span>
                    <span>-{formatPrice(order.discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Delivery Charge</span>
                  <span>
                    {Number(order.deliveryCharge) === 0
                      ? "FREE"
                      : formatPrice(order.deliveryCharge)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-pink-100 pt-4 text-lg font-extrabold text-gray-900">
                  <span>Total Amount</span>
                  <span className="text-pink-600">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Message */}
        <div className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-pink-500">
          <LuSparkles size={16} />
          Thank you for shopping with Glow Cart!
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/featured-products"
            className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-6 py-3 text-sm font-bold text-pink-600 transition hover:bg-pink-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default OrderDetails;
