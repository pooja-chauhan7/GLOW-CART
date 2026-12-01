
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { LuUsers, LuShoppingBag, LuCircleUserRound, LuRefreshCw } from "react-icons/lu";
import StatCard from "../components/StatCard";

const API = `${import.meta.env.VITE_API_URL}/api`;

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const fetchCustomers = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/auth/customers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch customers");
      }

      setCustomers(data.customers || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }, [customers, search]);

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">Customer Management</h2>
          <p className="mt-2 text-sm text-gray-500">
            View and manage registered customers.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-white disabled:opacity-60"
        >
          <LuRefreshCw className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Customers"
          value={customers.length}
          subtitle="Registered customers"
          icon={LuUsers}
          tone="bg-purple-50 text-purple-600"
        />

        <StatCard
          title="Total Customer Orders"
          value={customers.reduce(
            (sum, customer) => sum + Number(customer.totalOrders || 0), 0
          )}
          subtitle="Orders placed by registered customers"
          icon={LuShoppingBag}
          tone="bg-pink-50 text-pink-600"
        />
      </div>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or phone..."
          className="w-full rounded-xl border px-4 py-3 outline-none focus:border-pink-500"
        />

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading customers...
          </p>
        ) : filteredCustomers.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            No customers found.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b text-xs text-gray-400">
                  <th className="p-3">Customer</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Orders</th>
                  <th className="p-3">Total Spent</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id} className="border-b last:border-0">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-pink-600">
                          <LuCircleUserRound size={20} />
                        </div>
                        <span className="font-semibold">
                          {customer.name || "Customer"}
                        </span>
                      </div>
                    </td>

                    <td className="p-3 text-sm text-gray-600">
                      {customer.email || "—"}
                    </td>

                    <td className="p-3 text-sm text-gray-600">
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="p-3 text-sm font-semibold">
                      {customer.totalOrders || 0}
                    </td>

                    <td className="p-3 text-sm font-bold text-pink-600">
                      {money(Number(customer.totalSpent || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminCustomers;
