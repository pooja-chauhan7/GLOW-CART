
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuCircleCheckBig,
  LuShoppingBag,
  LuClipboardList,
} from "react-icons/lu";

function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setError("Payment session ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Payment verification failed.");
        }

        if (data.paymentStatus !== "Paid") {
          setError("Payment is not confirmed yet. Please try again.");
          return;
        }

        const paidOrder = {
          ...data.order,
          paymentMethod: "Online",
          paymentStatus: "Paid",
          orderStatus: "Placed",
        };

        setOrder(paidOrder);

        localStorage.setItem(
          "glowLastOrder",
          JSON.stringify(paidOrder)
        );

        localStorage.removeItem("glowCart");

        window.dispatchEvent(new Event("cartUpdated"));
        window.dispatchEvent(new Event("ordersUpdated"));
      } catch (err) {
        console.error("Payment verification error:", err);
        setError(err.message || "Unable to verify payment.");
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-lg font-semibold text-pink-600">
          Verifying your payment...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Payment Verification
        </h1>
        <p className="text-red-600">{error}</p>
        <Link to="/home" className="text-pink-600 underline">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-pink-50/60 px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <LuCircleCheckBig size={48} className="text-green-600" />
        </div>

        <p className="font-bold uppercase tracking-widest text-pink-600">
          Glow Cart
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
          Order Placed Successfully!
        </h1>

        <p className="mt-3 text-gray-500">
          Your payment was successful. Thank you for shopping with us!
        </p>

        <div className="mt-7 rounded-2xl bg-pink-50 p-5 text-left">
          <div className="flex justify-between gap-3 border-b border-pink-100 pb-4">
            <span className="text-gray-500">Order ID</span>
            <strong className="break-all">{order?.orderId}</strong>
          </div>

          <div className="flex justify-between py-4">
            <span className="text-gray-500">Payment Method</span>
            <strong>Online (Stripe)</strong>
          </div>

          <div className="flex justify-between border-b border-pink-100 pb-4">
            <span className="text-gray-500">Payment Status</span>
            <strong className="text-green-600">Paid</strong>
          </div>

          <div className="flex justify-between pt-4">
            <span className="font-semibold">Total Amount</span>
            <strong className="text-xl text-pink-600">
              ₹{Number(order?.total || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white"
          >
            <LuClipboardList size={18} />
            View My Orders
          </Link>

          <Link
            to="/home"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-200 px-6 py-3 font-semibold text-pink-600"
          >
            <LuShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

export default PaymentSuccess;
