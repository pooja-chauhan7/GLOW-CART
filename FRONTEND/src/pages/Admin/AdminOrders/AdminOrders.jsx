
import { useCallback, useEffect, useState } from "react";
import {
  LuPackage,
  LuCalendarDays,
  LuMapPin,
  LuCreditCard,
  LuRefreshCw,
  LuLoaderCircle,
  LuSearch,
  LuShoppingBag,
} from "react-icons/lu";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

const ORDER_STATUSES = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const getToken = () => localStorage.getItem("token");

const formatPrice = (amount = 0) =>
  `₹${Number(amount).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Placed: "bg-blue-100 text-blue-700",
    Processing: "bg-yellow-100 text-yellow-700",
    Shipped: "bg-purple-100 text-purple-700",
    Delivered: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      toast.error(error.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: data.order.orderStatus }
            : order
        )
      );

      toast.success("Order status updated successfully!");
    } catch (error) {
      toast.error(error.message || "Unable to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      order.orderId?.toLowerCase().includes(searchText) ||
      order.address?.fullName?.toLowerCase().includes(searchText) ||
      order.address?.phone?.includes(searchText) ||
      order.address?.email?.toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "All" || order.orderStatus === filterStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <LuLoaderCircle className="animate-spin text-pink-600" size={35} />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-pink-600">
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View customer orders and update their delivery status.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 rounded-lg border border-pink-200 px-4 py-2 text-sm font-semibold text-pink-600 transition hover:bg-pink-50"
        >
          <LuRefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {ORDER_STATUSES.map((status) => (
          <div
            key={status}
            className="rounded-xl border border-pink-100 bg-white p-4 shadow-sm"
          >
            <p className="text-xs text-gray-500">{status}</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">
              {orders.filter((order) => order.orderStatus === status).length}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <LuSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search order ID, customer, phone or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-pink-400"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(event) => setFilterStatus(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-pink-400"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-pink-200 bg-white py-16 text-center">
          <LuPackage className="mx-auto mb-3 text-pink-300" size={42} />
          <h3 className="font-semibold text-gray-700">No orders found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-xl border border-pink-100 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-pink-50/50 p-4">
                <div>
                  <p className="font-bold text-gray-800">
                    Order #{order.orderId}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <LuCalendarDays size={13} />
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(order.orderStatus)}`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="grid gap-5 p-4 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <LuShoppingBag className="text-pink-600" />
                    Ordered Products
                  </h3>

                  <div className="space-y-3">
                    {order.items?.map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex items-center gap-3"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-pink-50">
                            <LuPackage className="text-pink-400" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Qty: {item.quantity}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-gray-700">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-800">
                      <LuMapPin className="text-pink-600" />
                      Customer & Delivery Details
                    </h3>

                    <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                      <p className="font-semibold text-gray-800">
                        {order.address?.fullName || "N/A"}
                      </p>
                      <p>{order.address?.phone || "N/A"}</p>
                      <p>{order.address?.email || "N/A"}</p>
                      <p className="mt-2">
                        {[
                          order.address?.addressLine,
                          order.address?.city,
                          order.address?.state,
                          order.address?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-800">
                      <LuCreditCard className="text-pink-600" />
                      Payment Summary
                    </h3>

                    <div className="space-y-1 rounded-lg bg-gray-50 p-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-500">Discount</span>
                        <span className="text-green-600">
                          -{formatPrice(order.discountAmount)}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-500">Delivery</span>
                        <span>{formatPrice(order.deliveryCharge)}</span>
                      </div>

                      <div className="flex justify-between border-t border-gray-200 pt-2 font-bold text-gray-800">
                        <span>Total</span>
                        <span>{formatPrice(order.total)}</span>
                      </div>

                      <p className="pt-1 text-xs text-gray-500">
                        {order.paymentMethod} · {order.paymentStatus}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 p-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    UPDATE ORDER STATUS
                  </p>

                  <select
                    value={order.orderStatus}
                    disabled={
                      updatingId === order._id ||
                      ["Delivered", "Cancelled"].includes(order.orderStatus)
                    }
                    onChange={(event) =>
                      updateStatus(order._id, event.target.value)
                    }
                    className="mt-2 rounded-lg border border-pink-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 outline-none focus:border-pink-500 disabled:cursor-not-allowed disabled:bg-gray-100"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {updatingId === order._id && (
                  <span className="flex items-center gap-2 text-sm text-pink-600">
                    <LuLoaderCircle className="animate-spin" />
                    Updating...
                  </span>
                )}

                <p className="text-lg font-bold text-pink-600">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
