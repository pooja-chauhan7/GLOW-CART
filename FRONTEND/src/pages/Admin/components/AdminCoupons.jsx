
import { useEffect, useState } from "react";
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from "../../../utils/couponAPI";

const initialForm = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxDiscount: "",
  expiryDate: "",
  usageLimit: "",
  isActive: true,
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const data = await getCoupons();
      setCoupons(Array.isArray(data) ? data : data.coupons || []);
    } catch (err) {
      setError(err.message || "Unable to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);

      const couponData = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscount: form.maxDiscount === ""
          ? null
          : Number(form.maxDiscount),
        usageLimit: form.usageLimit === ""
          ? null
          : Number(form.usageLimit),
      };

      if (editingId) {
        await updateCoupon(editingId, couponData);
        setMessage("Coupon updated successfully!");
      } else {
        await createCoupon(couponData);
        setMessage("Coupon created successfully!");
      }

      resetForm();
      await fetchCoupons();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (coupon) => {
    setForm({
      code: coupon.code || "",
      discountType: coupon.discountType || "percentage",
      discountValue: coupon.discountValue ?? "",
      minOrderAmount: coupon.minOrderAmount ?? "",
      maxDiscount: coupon.maxDiscount ?? "",
      expiryDate: coupon.expiryDate
        ? coupon.expiryDate.slice(0, 10)
        : "",
      usageLimit: coupon.usageLimit ?? "",
      isActive: coupon.isActive ?? true,
    });

    setEditingId(coupon._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) {
      return;
    }

    try {
      setLoading(true);
      await deleteCoupon(id);
      setMessage("Coupon deleted successfully!");
      await fetchCoupons();
    } catch (err) {
      setError(err.message || "Failed to delete coupon");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (coupon) => {
    try {
      setLoading(true);

      await updateCoupon(coupon._id, {
        isActive: !coupon.isActive,
      });

      setMessage("Coupon status updated!");
      await fetchCoupons();
    } catch (err) {
      setError(err.message || "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-4 md:p-6 bg-white min-h-screen">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Coupon Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create and manage Glow Cart discount coupons.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-3 rounded-lg font-semibold"
        >
          + Add Coupon
        </button>
      </div>

      {/* Messages */}
      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {message && (
        <p className="bg-green-50 text-green-600 p-3 rounded-lg mb-4">
          {message}
        </p>
      )}

      {/* Coupon Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-pink-100 rounded-xl p-5 mb-8 shadow-sm"
        >
          <h2 className="text-lg font-bold mb-5 text-gray-800">
            {editingId ? "Edit Coupon" : "Create New Coupon"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium mb-2">
                Coupon Code *
              </label>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="e.g. GLOW20"
                required
                className="w-full border rounded-lg p-3 uppercase"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Discount Type *
              </label>
              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Discount Value *
              </label>
              <input
                type="number"
                name="discountValue"
                value={form.discountValue}
                onChange={handleChange}
                min="1"
                required
                className="w-full border rounded-lg p-3"
                placeholder="Enter discount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Minimum Order Amount (₹)
              </label>
              <input
                type="number"
                name="minOrderAmount"
                value={form.minOrderAmount}
                onChange={handleChange}
                min="0"
                className="w-full border rounded-lg p-3"
                placeholder="e.g. 499"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Maximum Discount (₹)
              </label>
              <input
                type="number"
                name="maxDiscount"
                value={form.maxDiscount}
                onChange={handleChange}
                min="0"
                className="w-full border rounded-lg p-3"
                placeholder="Optional"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Expiry Date *
              </label>
              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Usage Limit
              </label>
              <input
                type="number"
                name="usageLimit"
                value={form.usageLimit}
                onChange={handleChange}
                min="1"
                className="w-full border rounded-lg p-3"
                placeholder="Optional"
              />
            </div>

            <div className="flex items-center gap-3 mt-6">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-5 h-5 accent-pink-600"
              />
              <label className="font-medium text-gray-700">
                Active Coupon
              </label>
            </div>

          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {loading ? "Saving..." : editingId ? "Update Coupon" : "Create Coupon"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="border px-6 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Coupon Table */}
      <div className="border rounded-xl overflow-x-auto">
        <table className="w-full text-left min-w-[750px]">
          <thead className="bg-pink-50">
            <tr>
              <th className="p-4">Coupon Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Expiry Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && coupons.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center">
                  Loading coupons...
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  No coupons found. Create your first coupon!
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon._id} className="border-t">
                  <td className="p-4 font-bold text-pink-600">
                    {coupon.code}
                  </td>

                  <td className="p-4">
                    {coupon.discountType === "percentage"
                      ? `${coupon.discountValue}%`
                      : `₹${coupon.discountValue}`}
                  </td>

                  <td className="p-4">
                    ₹{coupon.minOrderAmount || 0}
                  </td>

                  <td className="p-4">
                    {coupon.expiryDate
                      ? new Date(coupon.expiryDate).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => handleToggle(coupon)}
                      disabled={loading}
                      className={`px-3 py-1 rounded-full text-sm ${
                        coupon.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {coupon.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>

                  <td className="p-4">
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleEdit(coupon)}
                        className="text-blue-600 font-medium"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(coupon._id)}
                        className="text-red-600 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminCoupons;
