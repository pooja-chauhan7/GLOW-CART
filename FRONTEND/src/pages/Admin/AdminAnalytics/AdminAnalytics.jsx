
import { useEffect, useState } from "react";

function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/analytics`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await response.json();

        if (data.success) {
          setAnalytics(data.analytics);
        }
      } catch (error) {
        console.error("Analytics Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <p>Loading analytics...</p>;

  if (!analytics) return <p>Unable to load analytics.</p>;

  return (
  
  <div className="p-6 space-y-6">
    <div>
      <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>
      <p className="text-sm text-gray-500 mt-1">
        Track your store's performance and orders
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <div className="bg-white p-5 rounded-xl shadow-sm border">
        <p className="text-gray-500 text-sm">Total Orders</p>
        <h3 className="text-3xl font-bold mt-2">{analytics.totalOrders}</h3>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border">
        <p className="text-gray-500 text-sm">Delivered Orders</p>
        <h3 className="text-3xl font-bold text-green-600 mt-2">
          {analytics.deliveredOrders}
        </h3>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border">
        <p className="text-gray-500 text-sm">Pending Orders</p>
        <h3 className="text-3xl font-bold text-orange-500 mt-2">
          {analytics.pendingOrders}
        </h3>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border">
        <p className="text-gray-500 text-sm">Cancelled Orders</p>
        <h3 className="text-3xl font-bold text-red-500 mt-2">
          {analytics.cancelledOrders}
        </h3>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-pink-50 p-6 rounded-xl border border-pink-100">
        <p className="text-gray-600 text-sm">Paid Revenue</p>
        <h3 className="text-3xl font-bold text-pink-600 mt-2">
          ₹{Number(analytics.paidRevenue || 0).toLocaleString("en-IN")}
        </h3>
      </div>

      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Payment Methods</h3>

        <div className="flex justify-between mb-3">
          <span className="text-gray-600">Cash on Delivery</span>
          <strong>{analytics.codOrders}</strong>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Online Payment</span>
          <strong>{analytics.onlineOrders}</strong>
        </div>
      </div>
    </div>
  </div>

  );
};

export default AdminAnalytics;
