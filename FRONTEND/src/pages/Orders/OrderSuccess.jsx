
import { Link, Navigate } from "react-router-dom";
import {
  LuCircleCheckBig,
  LuPackage,
  LuShoppingBag,
  LuClipboardList,
} from "react-icons/lu";

function OrderSuccess() {
  let order = null;

  try {
    order = JSON.parse(
      localStorage.getItem("glowLastOrder") || "null"
    );
  } catch {
    order = null;
  }

  if (!order?.orderId) {
    return <Navigate to="/home" replace />;
  }

  const address = order.address || {};

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-pink-50/60 px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-pink-100 bg-white p-7 text-center shadow-lg shadow-pink-100 sm:p-10">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <LuCircleCheckBig size={48} className="text-green-600" />
        </div>

        <p className="text-sm font-bold uppercase tracking-[0.2em] text-pink-600">
          Glow Cart
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
          Order Placed Successfully!
        </h1>

        <p className="mt-3 leading-7 text-gray-500">
          Thank you for shopping with Glow Cart. Your order has been
          successfully placed.
        </p>

        {/* Order Details */}
        <div className="mt-7 rounded-2xl bg-pink-50 p-5 text-left">
          <div className="flex items-center justify-between gap-3 border-b border-pink-100 pb-4">
            <span className="text-sm text-gray-500">Order ID</span>
            <span className="break-all text-right font-bold text-gray-900">
              {order.orderId}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-pink-100 py-4">
            <span className="text-sm text-gray-500">Payment Method</span>
            <span className="font-semibold text-gray-900">
              {order.paymentMethod || "COD"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-pink-100 py-4">
            <span className="text-sm text-gray-500">Payment Status</span>
            <span className="font-semibold text-gray-900">
              {order.paymentStatus || "Pending"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-pink-100 py-4">
            <span className="text-sm text-gray-500">Order Status</span>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
              {order.orderStatus || "Placed"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4">
            <span className="font-semibold text-gray-800">
              Total Amount
            </span>
            <span className="text-xl font-extrabold text-pink-600">
              ₹{Number(order.total || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="mt-5 rounded-xl border border-gray-100 p-4 text-left">
          <div className="flex items-center gap-2 font-semibold text-gray-800">
            <LuPackage size={19} className="text-pink-600" />
            Delivery Address
          </div>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            {address.fullName}
            <br />
            {address.addressLine || address.address}
            {address.landmark ? `, ${address.landmark}` : ""}
            <br />
            {address.city}, {address.state} - {address.pincode}
            <br />
            Phone: {address.phone}
            {address.email && (
              <>
                <br />
                Email: {address.email}
              </>
            )}
          </p>
        </div>

        <p className="mt-5 text-sm text-gray-500">
          Cash on Delivery selected — payment is due when your order arrives.
        </p>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white transition hover:bg-pink-700"
          >
            <LuClipboardList size={18} />
            View My Orders
          </Link>

          <Link
            to="/home"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-200 px-6 py-3 font-semibold text-pink-600 transition hover:bg-pink-50"
          >
            <LuShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

export default OrderSuccess;