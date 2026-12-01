
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const COMBO_URL = `${API_URL}/combos`;
const PRODUCT_URL = `${API_URL}/products`;

const initialForm = {
  name: "",
  description: "",
  image: "",
  offerType: "percentage_discount",
  selectionMode: "admin",
  products: [],
  minSelection: 1,
  maxSelection: 3,
  discountPercentage: 10,
  buyQuantity: 1,
  freeQuantity: 1,
  startDate: "",
  endDate: "",
  isActive: true,
};

const offerTypes = [
  { value: "fixed_price", label: "Fixed Price Combo" },
  { value: "percentage_discount", label: "Percentage Discount" },
  { value: "buy_x_get_y_free", label: "Buy X Get Y Free" },
  { value: "mix_match", label: "Mix & Match" },
];

function AdminCombos() {
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // FETCH COMBOS
  const fetchCombos = async () => {
    try {
      const response = await fetch(COMBO_URL, {
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch combos.");
      }

      setCombos(data.combos || []);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      const response = await fetch(PRODUCT_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products.");
      }

      setProducts(
        Array.isArray(data) ? data : data.products || []
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchCombos();
    fetchProducts();
  }, []);

  // HANDLE INPUTS
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // PRODUCT SELECTION
  const toggleProduct = (productId) => {
    setForm((prev) => {
      const exists = prev.products.some(
        (item) => String(item.product) === String(productId)
      );

      return {
        ...prev,
        products: exists
          ? prev.products.filter(
              (item) => String(item.product) !== String(productId)
            )
          : [
              ...prev.products,
              {
                product: productId,
                quantity: 1,
                maxQuantity: 10,
              },
            ],
      };
    });
  };

  // PRODUCT QUANTITY
  const updateProductQuantity = (productId, field, value) => {
    setForm((prev) => ({
      ...prev,
      products: prev.products.map((item) =>
        String(item.product) === String(productId)
          ? { ...item, [field]: Number(value) }
          : item
      ),
    }));
  };

  // CLOUDINARY IMAGE UPLOAD
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    try {
      setImageUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      const imageUrl =
        data.imageUrl || data.url || data.image;

      if (!imageUrl) {
        throw new Error("Image URL was not returned by the server.");
      }

      setForm((prev) => ({
        ...prev,
        image: imageUrl,
      }));

      toast.success("Image uploaded successfully.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setImageUploading(false);
      e.target.value = "";
    }
  };

  // RESET FORM
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // EDIT COMBO
  const handleEdit = (combo) => {
    setEditingId(combo._id);

    setForm({
      name: combo.name || "",
      description: combo.description || "",
      image: combo.image || "",
      offerType: combo.offerType || "percentage_discount",
      selectionMode: combo.selectionMode || "admin",
      products: (combo.products || []).map((item) => ({
        product: item.product?._id || item.product,
        quantity: item.quantity || 1,
        maxQuantity: item.maxQuantity || 10,
      })),
      minSelection: combo.minSelection || 1,
      maxSelection: combo.maxSelection || 3,
      discountPercentage: combo.discountPercentage ?? 10,
      buyQuantity: combo.buyQuantity || 1,
      freeQuantity: combo.freeQuantity || 1,
      startDate: combo.startDate
        ? new Date(combo.startDate).toISOString().slice(0, 10)
        : "",
      endDate: combo.endDate
        ? new Date(combo.endDate).toISOString().slice(0, 10)
        : "",
      isActive: combo.isActive ?? true,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // SAVE COMBO
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      return toast.error("Please enter combo name.");
    }

    if (form.products.length === 0) {
      return toast.error("Please select at least one product.");
    }

    if (
      form.selectionMode === "customer" &&
      Number(form.minSelection) > Number(form.maxSelection)
    ) {
      return toast.error("Maximum selection must be greater than minimum.");
    }

    const payload = {
      ...form,
      minSelection: Number(form.minSelection),
      maxSelection: Number(form.maxSelection),
      discountPercentage: Number(form.discountPercentage),
      buyQuantity: Number(form.buyQuantity),
      freeQuantity: Number(form.freeQuantity),
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      products: form.products.map((item) => ({
        product: item.product,
        quantity: Number(item.quantity),
        maxQuantity: Number(item.maxQuantity),
      })),
    };

    try {
      setLoading(true);

      const response = await fetch(
        editingId ? `${COMBO_URL}/${editingId}` : COMBO_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers,
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save combo.");
      }

      toast.success(data.message || "Combo saved successfully.");

      resetForm();
      fetchCombos();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // DELETE COMBO
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this combo?")) {
      return;
    }

    try {
      const response = await fetch(`${COMBO_URL}/${id}`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete combo.");
      }

      toast.success(data.message);
      fetchCombos();
    } catch (error) {
      toast.error(error.message);
    }
  };

  // TOGGLE STATUS
  const toggleStatus = async (combo) => {
    try {
      const response = await fetch(`${COMBO_URL}/${combo._id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          isActive: !combo.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      toast.success("Combo status updated.");
      fetchCombos();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getProductName = (item) => {
    const productId = String(item.product?._id || item.product);

    return (
      products.find((product) => String(product._id) === productId)?.name ||
      item.product?.name ||
      "Product"
    );
  };

  return (
    <div className="space-y-8 text-gray-800">
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold">Combo Offers</h2>
        <p className="mt-1 text-sm text-gray-500">
          Create and manage Glow Cart combo offers.
        </p>
      </div>

      {/* COMBO FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-pink-100 bg-white p-5 shadow-sm md:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">
            {editingId ? "Edit Combo" : "Create New Combo"}
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-medium text-gray-500 hover:text-pink-600"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* NAME */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Combo Name *
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Example: Glow Essentials Combo"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            placeholder="Describe this combo offer..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
          />
        </div>

        {/* IMAGE */}
      
{/* IMAGE */}
<div>
  <label className="mb-2 block text-sm font-medium">
    Combo Image
  </label>

  {/* IMAGE URL */}
  <input
    type="url"
    value={form.image}
    onChange={(e) =>
      setForm((prev) => ({
        ...prev,
        image: e.target.value,
      }))
    }
    placeholder="Paste image URL here (https://...)"
    className="mb-3 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
  />

  <p className="mb-3 text-xs text-gray-500">
    Or upload an image from your device.
  </p>

  {/* IMAGE UPLOAD */}
  <input
    type="file"
    accept="image/*"
    onChange={handleImageUpload}
    className="block w-full text-sm"
  />

  {imageUploading && (
    <p className="mt-2 text-sm text-pink-600">
      Uploading image...
    </p>
  )}

  {/* IMAGE PREVIEW */}
  {form.image && (
    <div className="mt-3">
      <img
        src={form.image}
        alt="Combo preview"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        onLoad={(e) => {
          e.currentTarget.style.display = "block";
        }}
        className="h-32 w-32 rounded-xl border object-cover"
      />

      <button
        type="button"
        onClick={() =>
          setForm((prev) => ({
            ...prev,
            image: "",
          }))
        }
        className="mt-2 text-sm text-red-500 hover:text-red-700"
      >
        Remove Image
      </button>
    </div>
  )}
</div>


        {/* OFFER TYPE */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Combo Offer Type *
          </label>

          <select
            name="offerType"
            value={form.offerType}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
          >
            {offerTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* SELECTION MODE */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Product Selection Mode
          </label>

          <select
            name="selectionMode"
            value={form.selectionMode}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
          >
            <option value="admin">
              Admin selects fixed products
            </option>
            <option value="customer">
              Customer selects eligible products
            </option>
          </select>

          <p className="mt-2 text-xs text-gray-500">
            Customers can only select products added to this combo by admin.
          </p>
        </div>

        {/* DISCOUNT */}
        {form.offerType !== "buy_x_get_y_free" && (
          <div>
            <label className="mb-2 block text-sm font-medium">
              Discount Percentage (%)
            </label>

            <input
              type="number"
              name="discountPercentage"
              value={form.discountPercentage}
              onChange={handleChange}
              min="0"
              max="100"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-pink-400"
            />
          </div>
        )}

        {/* BUY X GET Y FREE */}
        {form.offerType === "buy_x_get_y_free" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Buy Quantity
              </label>

              <input
                type="number"
                name="buyQuantity"
                value={form.buyQuantity}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Free Quantity
              </label>

              <input
                type="number"
                name="freeQuantity"
                value={form.freeQuantity}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3"
              />
            </div>
          </div>
        )}

        {/* CUSTOMER SELECTION LIMITS */}
        {form.selectionMode === "customer" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Minimum Selection
              </label>

              <input
                type="number"
                name="minSelection"
                value={form.minSelection}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Maximum Selection
              </label>

              <input
                type="number"
                name="maxSelection"
                value={form.maxSelection}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3"
              />
            </div>
          </div>
        )}

        {/* PRODUCT SELECTION */}
        <div>
          <label className="mb-3 block text-sm font-semibold">
            Select Products *
          </label>

          {products.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
              No products available.
            </p>
          ) : (
            <div className="max-h-96 space-y-3 overflow-y-auto rounded-xl border border-gray-200 p-3">
              {products.map((product) => {
                const selected = form.products.find(
                  (item) =>
                    String(item.product) === String(product._id)
                );

                return (
                  <div
                    key={product._id}
                    className="rounded-xl border border-gray-100 p-3"
                  >
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        onChange={() => toggleProduct(product._id)}
                        className="h-4 w-4 accent-pink-600"
                      />

                      <img
                        src={
                          product.image ||
                          product.images?.[0] ||
                          "/placeholder.png"
                        }
                        alt={product.name}
                        className="h-14 w-14 rounded-lg object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-500">
                          ₹{product.discountPrice ?? product.price}
                        </p>
                      </div>
                    </label>

                    {selected && (
                      <div className="mt-3 grid grid-cols-2 gap-3 pl-7">
                        <div>
                          <label className="mb-1 block text-xs text-gray-500">
                            Default Quantity
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={selected.quantity}
                            onChange={(e) =>
                              updateProductQuantity(
                                product._id,
                                "quantity",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-gray-500">
                            Maximum Quantity
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={selected.maxQuantity}
                            onChange={(e) =>
                              updateProductQuantity(
                                product._id,
                                "maxQuantity",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <p className="mt-2 text-xs text-gray-500">
            Selected products: {form.products.length}
          </p>
        </div>

        {/* DATES */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Start Date
            </label>

            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              End Date
            </label>

            <input
              type="date"
              name="endDate"
              value={form.endDate}
              min={form.startDate || undefined}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-3"
            />
          </div>
        </div>

        {/* ACTIVE STATUS */}
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleChange}
            className="h-4 w-4 accent-pink-600"
          />
          Active Combo
        </label>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading || imageUploading}
          className="rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : editingId
              ? "Update Combo"
              : "Create Combo"}
        </button>
      </form>

      {/* COMBO LIST */}
      <div>
        <h3 className="mb-4 text-xl font-bold">
          All Combo Offers ({combos.length})
        </h3>

        {combos.length === 0 ? (
          <div className="rounded-2xl border bg-white p-8 text-center text-gray-500">
            No combo offers created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {combos.map((combo) => (
              <div
                key={combo._id}
                className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm"
              >
                {combo.image && (
                  <img
                    src={combo.image}
                    alt={combo.name}
                    className="h-44 w-full object-cover"
                  />
                )}

                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold">{combo.name}</h4>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        combo.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {combo.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500">
                    {combo.description}
                  </p>

                  <p className="text-sm">
                    <strong>Offer:</strong>{" "}
                    {offerTypes.find(
                      (type) => type.value === combo.offerType
                    )?.label || combo.offerType}
                  </p>

                  <p className="text-sm">
                    <strong>Selection:</strong> {combo.selectionMode}
                  </p>

                  {combo.offerType !== "buy_x_get_y_free" && (
                    <p className="text-sm">
                      <strong>Discount:</strong>{" "}
                      {combo.discountPercentage}%
                    </p>
                  )}

                  <div className="text-sm">
                    <strong>Products:</strong>
                    <ul className="mt-1 list-inside list-disc text-gray-600">
                      {(combo.products || []).map((item, index) => (
                        <li key={index}>
                          {getProductName(item)} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t pt-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(combo)}
                      className="rounded-lg bg-pink-50 px-4 py-2 text-sm font-medium text-pink-700 hover:bg-pink-100"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(combo)}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200"
                    >
                      {combo.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(combo._id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminCombos;
