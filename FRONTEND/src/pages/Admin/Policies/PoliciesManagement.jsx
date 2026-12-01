
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api/policies`;

const POLICY_TYPES = [
  { label: "Privacy Policy", value: "privacy-policy" },
  { label: "Return & Refund Policy", value: "return-refund-policy" },
  { label: "Exchange Policy", value: "exchange-policy" },
  { label: "Cancellation Policy", value: "cancellation-policy" },
  { label: "Shipping & Delivery Policy", value: "shipping-delivery-policy" },
  { label: "Terms & Conditions", value: "terms-and-conditions" },
  { label: "Other / Custom Policy", value: "other" },
];

export default function PoliciesManagement() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterType, setFilterType] = useState("all");

  const [formData, setFormData] = useState({
    slug: "",
    title: "",
    content: "",
  });

  const getToken = () => localStorage.getItem("token");

  // Fetch all policies
  const fetchPolicies = async () => {
    setLoading(true);

    try {
      const res = await fetch(API_URL);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch policies");
      }

      setPolicies(data.policies || []);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to load policies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  // Check custom policy
  const isCustomPolicy = (slug) =>
    !POLICY_TYPES.some((type) => type.value === slug && type.value !== "other");

  // Open Add Form
  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      slug: "",
      title: "",
      content: "",
    });
    setShowForm(true);
  };

  // Open Edit Form
  const handleEdit = (policy) => {
    setEditingId(policy._id);

    setFormData({
      slug: policy.slug || "other",
      title: policy.title || "",
      content: policy.content || "",
    });

    setShowForm(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save policy
  const handleSave = async (e) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      toast.error("Please login as admin first");
      return;
    }

    if (!formData.slug) {
      toast.error("Please select policy type");
      return;
    }

    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Please enter policy title and content");
      return;
    }

    setSaving(true);

    try {
      const selectedSlug =
        formData.slug === "other" && !editingId
          ? undefined
          : formData.slug;

      const res = await fetch(`${API_URL}/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...(selectedSlug ? { slug: selectedSlug } : {}),
          title: formData.title.trim(),
          content: formData.content,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save policy");
      }

      toast.success(
        editingId
          ? "Policy updated successfully!"
          : "Policy added successfully!"
      );

      setShowForm(false);
      setEditingId(null);
      setFormData({ slug: "", title: "", content: "" });

      await fetchPolicies();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Delete policy
  const handleDelete = async (id) => {
    const token = getToken();

    if (!token) {
      toast.error("Please login as admin first");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this policy?"
    );

    if (!confirmed) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete policy");
      }

      toast.success("Policy deleted successfully!");

      setPolicies((prev) =>
        prev.filter((policy) => policy._id !== id)
      );
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not delete policy");
    }
  };

  // Cancel form
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      slug: "",
      title: "",
      content: "",
    });
  };

  // Filter policies
  const filteredPolicies = policies.filter((policy) => {
    if (filterType === "all") return true;

    if (filterType === "other") {
      return isCustomPolicy(policy.slug);
    }

    return policy.slug === filterType;
  });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">
            Policies Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add, edit and manage all your store policies.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white hover:bg-pink-700"
        >
          + Add New Policy
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">

          <h3 className="mb-5 text-xl font-bold text-gray-900">
            {editingId ? "Edit Policy" : "Add New Policy"}
          </h3>

          <form onSubmit={handleSave} className="space-y-4">

            {/* Policy Type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Policy Category
              </label>

              <select
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                disabled={!!editingId}
                required
                className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-pink-500"
              >
                <option value="">Choose Policy Category</option>

                {POLICY_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}

                {editingId &&
                  formData.slug &&
                  isCustomPolicy(formData.slug) && (
                    <option value={formData.slug}>
                      Custom Policy
                    </option>
                  )}
              </select>

              {editingId && (
                <p className="mt-1 text-xs text-gray-500">
                  Category cannot be changed while editing.
                </p>
              )}
            </div>

            {/* Policy Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Policy Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Privacy Policy"
                disabled={!!editingId}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-pink-500"
                required
              />
            </div>

            {/* Policy Content */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Policy Content
              </label>

              <textarea
                name="content"
                rows={10}
                value={formData.content}
                onChange={handleChange}
                placeholder="Write your complete policy here..."
                className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-pink-500"
                required
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-pink-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-pink-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Policy"
                  : "Save Policy"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h3 className="text-lg font-bold text-gray-800">
            All Store Policies
          </h3>

          <p className="text-sm text-gray-500">
            Total Policies: {policies.length}
          </p>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-pink-500 sm:w-72"
        >
          <option value="all">All Policies</option>

          {POLICY_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

      </div>

      {/* Policies List */}
      <div className="space-y-4">

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading policies...
          </p>
        ) : filteredPolicies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">

            <h3 className="text-lg font-bold text-gray-700">
              No Policies Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No policies available in this category.
            </p>

          </div>
        ) : (
          filteredPolicies.map((policy) => {

            const category = POLICY_TYPES.find(
              (type) => type.value === policy.slug
            );

            return (
              <div
                key={policy._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div className="min-w-0">

                    <span className="mb-2 inline-block rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600">
                      {category?.label || "Custom Policy"}
                    </span>

                    <h3 className="text-lg font-bold text-gray-900">
                      {policy.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Last updated:{" "}
                      {policy.updatedAt
                        ? new Date(policy.updatedAt).toLocaleDateString("en-IN")
                        : "Not available"}
                    </p>

                  </div>

                  <div className="flex shrink-0 gap-2">

                    <button
                      onClick={() => handleEdit(policy)}
                      className="rounded-lg bg-pink-50 px-4 py-2 text-sm font-bold text-pink-600 hover:bg-pink-100"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(policy._id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>

                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm text-gray-600">
                  {policy.content.replace(/<[^>]*>/g, "").slice(0, 180)}
                  {policy.content.length > 180 ? "..." : ""}
                </p>

              </div>
            );
          })
        )}

      </div>
    </div>
  );
}
