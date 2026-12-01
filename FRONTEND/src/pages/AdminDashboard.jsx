
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import {
  LuLayoutDashboard,
  LuPackage,
  LuShoppingBag,
  LuUsers,
  LuChartNoAxesCombined,
  LuSettings,
  LuShieldCheck,
  LuTicketPercent,
  LuTags,
  LuStar,
  LuGift,
} from "react-icons/lu";
import AdminCombos from "./Admin/AdminCombos/AdminCombos";
import AdminOverview from "./Admin/AdminOverview/AdminOverview";
import AdminCustomers from "./Admin/AdminCustomers/AdminCustomers";
import AdminSettings from "./Admin/Settings/AdminSettings";
import AdminAnalytics from "./Admin/AdminAnalytics/AdminAnalytics";
import AdminOrders from "./Admin/AdminOrders/AdminOrders";
import Reviews from "./Admin/Reviews/Reviews";
import AdminProducts from "./Admin/AdminProducts/AdminProducts";
import AdminCoupons from "./Admin/components/AdminCoupons";
import AdminHeader from "./Admin/components/AdminHeader";
import AdminSidebar from "./Admin/components/AdminSidebar";
import PoliciesManagement from "./Admin/Policies/PoliciesManagement";
import AdminCategory from "./Admin/AdminCategory/AdminCategory";
import AddCategory from "./Admin/AdminCategory/AddCategory";
import EditCategory from "./Admin/AdminCategory/EditCategory";

import ConfirmModal from "./Admin/Common/ConfirmModal";
import DeleteConfirmation from "./Admin/Common/DeleteConfirmation";

const API = `${import.meta.env.VITE_API_URL}/api`;

const initialForm = {
  name: "",
  brand: "",
  description: "",
  keyBenefits: "",
  howToUse: "",
  ingredients: "",

  disclaimer: "",
  specifications: [],
  variantLabel: "Select Shade",
  variants: [],

  skinType: "",
  concern: "",
  formulation: "",
  quantity: "",
  countryOfOrigin: "",
  price: "",
  discountPercentage: "0",
  image: "",
  category: "",
  stock: "",
};

const navigation = [
  { name: "Dashboard", icon: LuLayoutDashboard },
  { name: "Categories", icon: LuTags },
  { name: "Products", icon: LuPackage },
  { name: "Orders", icon: LuShoppingBag },
  { name: "Reviews", icon: LuStar },
  { name: "Customers", icon: LuUsers },
  { name: "Analytics", icon: LuChartNoAxesCombined },
  { name: "Settings", icon: LuSettings },
  { name: "Policies", icon: LuShieldCheck },
  { name: "Coupons", icon: LuTicketPercent },
  {
  name: "Combo Offers",
  icon: LuGift,
},
];

function AdminDashboard() {
  const navigate = useNavigate();
  const { pathname: path } = useLocation();

  const [products, setProducts] = useState([]);
  const [categoryList, setCategoryList] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  // Product gallery images
  const [productImageFiles, setProductImageFiles] = useState([]);
  const [productImages, setProductImages] = useState([]);

  // Product description images
  const [descriptionImageFiles, setDescriptionImageFiles] = useState([]);
  const [descriptionImages, setDescriptionImages] = useState([]);

  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [categoryFetching, setCategoryFetching] = useState(false);
  const [productImageUploading, setProductImageUploading] = useState(false);
  const [descriptionImageUploading, setDescriptionImageUploading] = useState(false);

  const [draggedItem, setDraggedItem] = useState(null);

  // Sidebar navigation with saved order
  const [navigationItems, setNavigationItems] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("glowCartAdminNavigation")
      );

      if (Array.isArray(saved)) {
        const validSaved = [...new Set(saved)].filter((name) =>
          navigation.some((item) => item.name === name)
        );

        const pinnedItems = [
          "Dashboard",
          "Categories",
          "Products",
          "Coupons",
          "Combo Offers",
        ];

        const remainingItems = navigation
          .map((item) => item.name)
          .filter((name) => !pinnedItems.includes(name));

        return [
          ...pinnedItems,
          ...validSaved.filter(
            (name) => !pinnedItems.includes(name)
          ),
          ...remainingItems.filter(
            (name) => !validSaved.includes(name)
          ),
        ];
      }
    } catch {}

    return navigation.map((item) => item.name);
  });

  const orderedNavigation = useMemo(
    () =>
      navigationItems
        .map((name) => navigation.find((item) => item.name === name))
        .filter(Boolean),
    [navigationItems]
  );

  useEffect(() => {
    if (path.startsWith("/admin/admincategory")) {
      setActivePage("Categories");
    } else if (path.includes("admincoupons")) {
      setActivePage("Coupons");
    } else if (path === "/admin" || path === "/admin/") {
      setActivePage("Dashboard");
    }
  }, [path]);

  // Reset product images
  const resetProductImages = () => {
    setProductImageFiles([]);
    setProductImages([]);
  };

  // Reset description images
  const resetDescriptionImages = () => {
    setDescriptionImageFiles([]);
    setDescriptionImages([]);
  };

  // Sidebar navigation reorder
  const reorderNavigation = (target) => {
    if (!draggedItem || draggedItem === target) return;

    setNavigationItems((previous) => {
      const updated = [...previous];

      const from = updated.indexOf(draggedItem);
      const to = updated.indexOf(target);

      if (from < 0 || to < 0) return previous;

      updated.splice(from, 1);
      updated.splice(to, 0, draggedItem);

      localStorage.setItem(
        "glowCartAdminNavigation",
        JSON.stringify(updated)
      );

      return updated;
    });

    setDraggedItem(null);
  };

  // Fetch Products
  const fetchProducts = async (showError = true) => {
    setFetching(true);

    try {
      const res = await fetch(`${API}/products`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Products fetch failed");
      }

      setProducts(
        Array.isArray(data.products) ? data.products : []
      );
    } catch (error) {
      if (showError) toast.error(error.message);
    } finally {
      setFetching(false);
    }
  };

  // Fetch Categories
  const fetchCategories = async (showError = true) => {
    setCategoryFetching(true);

    try {
      const res = await fetch(`${API}/categories`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Categories fetch failed");
      }

      const list = Array.isArray(data)
        ? data
        : data.categories ||
          data.data ||
          (data.category ? [data.category] : []);

      setCategoryList(Array.isArray(list) ? list : []);
    } catch (error) {
      if (showError) toast.error(error.message);
    } finally {
      setCategoryFetching(false);
    }
  };

  useEffect(() => {
    fetchProducts(false);
    fetchCategories(false);
  }, []);

  const activeCategories = useMemo(
    () => categoryList.filter((item) => item.isActive !== false),
    [categoryList]
  );

  const getCategoryName = (category) => {
    if (category && typeof category === "object") {
      return category.name || "";
    }

    const value = String(category || "");

    return (
      categoryList.find(
        (item) => String(item._id) === value
      )?.name || value
    );
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = String(product.name || "")
        .toLowerCase()
        .includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        getCategoryName(product.category) === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter, categoryList]);

  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0
  );

  const inventoryValue = products.reduce(
    (sum, product) =>
      sum +
      Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  const lowStockProducts = products.filter(
    (product) => Number(product.stock || 0) <= 5
  );

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // Form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Select multiple product images
  const handleProductImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;

    const remainingSlots =
      5 - productImages.length - productImageFiles.length;

    if (remainingSlots <= 0) {
      toast.info("You can upload a maximum of 5 product images.");
      e.target.value = "";
      return;
    }

    const selected = selectedFiles.slice(0, remainingSlots);

    const validFiles = selected.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image.`);
        return false;
      }

      return true;
    });

    setProductImageFiles((previous) => [
      ...previous,
      ...validFiles,
    ]);

    if (selectedFiles.length > remainingSlots) {
      toast.info("Only 5 product images are allowed.");
    }

    e.target.value = "";
  };

  // Select multiple description images
  const handleDescriptionImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;

    const remainingSlots =
      10 - descriptionImages.length - descriptionImageFiles.length;

    if (remainingSlots <= 0) {
      toast.info("Maximum 10 description images are allowed.");
      e.target.value = "";
      return;
    }

    const selected = selectedFiles.slice(0, remainingSlots);

    const validFiles = selected.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image.`);
        return false;
      }

      return true;
    });

    setDescriptionImageFiles((previous) => [
      ...previous,
      ...validFiles,
    ]);

    if (selectedFiles.length > remainingSlots) {
      toast.info("Maximum 10 description images are allowed.");
    }

    e.target.value = "";
  };

  // Add Product Form
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });

    resetProductImages();
    resetDescriptionImages();

    setShowForm(true);
  };

  // Upload one image to Cloudinary
  const uploadImage = async (file) => {
    const token = localStorage.getItem("token");
    const body = new FormData();

    body.append("image", file);

    const res = await fetch(`${API}/upload`, {
      method: "POST",
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
      body,
    });

    const data = await res.json();

    if (!res.ok || !data.success || !data.imageUrl) {
      throw new Error(data.message || "Image upload failed");
    }

    return data.imageUrl;
  };

  // Add / Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.price ||
      !form.category
    ) {
      toast.error("Please fill all required product fields.");
      return;
    }

    if (productImages.length + productImageFiles.length > 5) {
      toast.error("Maximum 5 product images are allowed.");
      return;
    }

    if (
      descriptionImages.length + descriptionImageFiles.length > 10
    ) {
      toast.error("Maximum 10 description images are allowed.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      // Upload new product gallery images
      let images = [...productImages];

      if (productImageFiles.length > 0) {
        setProductImageUploading(true);

        const uploadedImages = await Promise.all(
          productImageFiles.map((file) => uploadImage(file))
        );

        images = [...images, ...uploadedImages];
      }

      images = images.slice(0, 5);

      // Upload new description images
      let finalDescriptionImages = [...descriptionImages];

      if (descriptionImageFiles.length > 0) {
        setDescriptionImageUploading(true);

        const uploadedDescriptionImages = await Promise.all(
          descriptionImageFiles.map((file) => uploadImage(file))
        );

        finalDescriptionImages = [
          ...finalDescriptionImages,
          ...uploadedDescriptionImages,
        ];
      }

      finalDescriptionImages = finalDescriptionImages.slice(0, 10);

      // Maintain old image field for existing frontend components
      const image = images[0] || "";

      const payload = {
        ...form,

        name: form.name.trim(),
        brand: form.brand.trim(),
        description: form.description.trim(),

        keyBenefits: form.keyBenefits
          .split("\n")
          .map((benefit) => benefit.trim())
          .filter(Boolean),

        howToUse: form.howToUse.trim(),
        ingredients: form.ingredients.trim(),

        disclaimer: (form.disclaimer || "").trim(),

        specifications: Array.isArray(form.specifications)
          ? form.specifications
              .filter(
                (item) =>
                  item.label?.trim() && item.value?.trim()
              )
              .map((item) => ({
                label: item.label.trim(),
                value: item.value.trim(),
              }))
          : [],

        variantLabel:
          (form.variantLabel || "").trim() || "Select Option",

        variants: Array.isArray(form.variants)
          ? form.variants
              .filter((item) => item.name?.trim())
              .map((item) => ({
                name: item.name.trim(),
                code: item.code?.trim() || "",
                image: item.image?.trim() || "",
                price:
                  item.price === "" || item.price == null
                    ? null
                    : Number(item.price),
                stock: Number(item.stock || 0),
                sku: item.sku?.trim() || "",
                isActive: item.isActive !== false,
              }))
          : [],

        skinType: form.skinType.trim(),
        concern: form.concern.trim(),
        formulation: form.formulation.trim(),
        quantity: form.quantity.trim(),
        countryOfOrigin: form.countryOfOrigin.trim(),

        price: Number(form.price),
        discountPercentage: Number(
          form.discountPercentage || 0
        ),
        stock: Number(form.stock || 0),

        image,
        images,
        descriptionImages: finalDescriptionImages,
      };

      const res = await fetch(
        editingId
          ? `${API}/products/${editingId}`
          : `${API}/products`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to save product"
        );
      }

      toast.success(
        editingId ? "Product updated!" : "Product added!"
      );

      setForm({ ...initialForm });
      resetProductImages();
      resetDescriptionImages();

      setEditingId(null);
      setShowForm(false);

      await fetchProducts(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setProductImageUploading(false);
      setDescriptionImageUploading(false);
    }
  };

  // Edit Product
  const handleEdit = (product) => {
    setEditingId(product._id);
    setProductImageFiles([]);

    // Load existing product gallery
    setProductImages(
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : product.image
          ? [product.image]
          : []
    );

    // Load existing description images
    setDescriptionImageFiles([]);
    setDescriptionImages(
      Array.isArray(product.descriptionImages)
        ? product.descriptionImages
        : []
    );

    setForm({
      name: product.name || "",
      brand: product.brand || "",
      description: product.description || "",

      keyBenefits: Array.isArray(product.keyBenefits)
        ? product.keyBenefits.join("\n")
        : "",

      howToUse: product.howToUse || "",
      ingredients: product.ingredients || "",

      disclaimer: product.disclaimer || "",

      specifications: Array.isArray(product.specifications)
        ? product.specifications.map((item) => ({
            label: item.label || "",
            value: item.value || "",
          }))
        : [],

      variantLabel: product.variantLabel || "Select Shade",

      variants: Array.isArray(product.variants)
        ? product.variants.map((item) => ({
            name: item.name || "",
            code: item.code || "",
            image: item.image || "",
            price: item.price ?? "",
            stock: item.stock ?? 0,
            sku: item.sku || "",
            isActive: item.isActive !== false,
          }))
        : [],

      skinType: product.skinType || "",
      concern: product.concern || "",
      formulation: product.formulation || "",
      quantity: product.quantity || "",
      countryOfOrigin: product.countryOfOrigin || "",

      price: String(product.price ?? ""),
      discountPercentage: String(
        product.discountPercentage ?? 0
      ),
      image: product.image || "",
      category: getCategoryName(product.category),
      stock: String(product.stock ?? 0),
    });

    setShowForm(true);
    setActivePage("Products");
    setSidebarOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Product
  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    setDeleteLoading(true);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${API}/products/${deleteId}`,
        {
          method: "DELETE",
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }

      toast.success("Product deleted!");
      setDeleteId(null);

      await fetchProducts(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Cancel Add / Edit
  const cancelEdit = () => {
    setEditingId(null);
    setForm({ ...initialForm });

    resetProductImages();
    resetDescriptionImages();

    setShowForm(false);
  };

  // Sidebar Page Navigation
  const changePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);

    if (page === "Categories") {
      navigate("/admin/admincategory/category");
      return;
    }

    if (page === "Coupons") {
      navigate("/admin/admincoupons");
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm });

    resetProductImages();
    resetDescriptionImages();

    if (page === "Products") {
      fetchCategories(false);
    }

    if (path !== "/admin") {
      navigate("/admin");
    }
  };

  // Logout
  const confirmLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    window.dispatchEvent(new Event("userLogout"));

    setShowLogoutConfirm(false);
    toast.success("Logged out!");

    navigate("/home", { replace: true });
  };

  const isCategoryRoute = path.startsWith(
    "/admin/admincategory"
  );

  return (
    <div className="min-h-screen bg-[#f8f8fb] text-gray-800">

      {/* Logout Confirmation */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        confirmText="Yes, Logout"
        danger
      />

      {/* Product Delete Confirmation */}
      <DeleteConfirmation
        isOpen={Boolean(deleteId)}
        title="Delete Product?"
        message="Are you sure you want to delete this product? This action cannot be undone."
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
      />

      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <div className="min-h-screen lg:pl-64">

        {/* Sidebar */}
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          orderedNavigation={orderedNavigation}
          draggedItem={draggedItem}
          setDraggedItem={setDraggedItem}
          reorderNavigation={reorderNavigation}
          activePage={activePage}
          changePage={changePage}
          productsCount={products.length}
          handleLogout={() => setShowLogoutConfirm(true)}
        />

        <div className="min-h-screen">

          {/* Header */}
          <AdminHeader
            setSidebarOpen={setSidebarOpen}
            onRefresh={() => {
              fetchProducts();
              fetchCategories();
            }}
            activePage={activePage}
            loading={
              loading || fetching || categoryFetching
            }
          />

          <main className="p-4 sm:p-8">

            {/* Category Routes */}
            {isCategoryRoute ? (
              path === "/admin/admincategory/category" ? (
                <AdminCategory />
              ) : path === "/admin/admincategory/add" ? (
                <AddCategory />
              ) : path.startsWith(
                  "/admin/admincategory/edit/"
                ) ? (
                <EditCategory />
              ) : (
                <AdminCategory />
              )
            ) : path === "/admin/admincoupons" ? (
              <AdminCoupons />
            ) : (
              <>

                {/* Dashboard */}
                {activePage === "Dashboard" && (
                  <AdminOverview
                    products={products}
                    totalStock={totalStock}
                    lowStockProducts={lowStockProducts}
                    inventoryValue={inventoryValue}
                    money={money}
                    getCategoryName={getCategoryName}
                    changePage={changePage}
                    openAddForm={openAddForm}
                  />
                )}

                {/* Products */}
                {activePage === "Products" && (
                  <AdminProducts
                    showForm={showForm}
                    fetchCategories={fetchCategories}
                    openAddForm={openAddForm}
                    editingId={editingId}
                    form={form}
                    setForm={setForm}
                    handleChange={handleChange}
                    categoryFetching={categoryFetching}
                    categoryList={categoryList}
                    activeCategories={activeCategories}

                    // Product gallery props
                    productImageFiles={productImageFiles}
                    setProductImageFiles={setProductImageFiles}
                    productImages={productImages}
                    setProductImages={setProductImages}
                    handleProductImageChange={handleProductImageChange}

                    // Description image props
                    descriptionImageFiles={descriptionImageFiles}
                    setDescriptionImageFiles={setDescriptionImageFiles}
                    descriptionImages={descriptionImages}
                    setDescriptionImages={setDescriptionImages}
                    handleDescriptionImageChange={handleDescriptionImageChange}

                    loading={
                      loading ||
                      productImageUploading ||
                      descriptionImageUploading
                    }
                    cancelEdit={cancelEdit}
                    handleSubmit={handleSubmit}
                    filteredProducts={filteredProducts}
                    products={products}
                    search={search}
                    setSearch={setSearch}
                    categoryFilter={categoryFilter}
                    setCategoryFilter={setCategoryFilter}
                    getCategoryName={getCategoryName}
                    money={money}
                    handleEdit={handleEdit}
                    handleDelete={handleDelete}
                  />
                )}

                {/* Categories */}
                {activePage === "Categories" && (
                  <AdminCategory />
                )}

                {/* Orders */}
                {activePage === "Orders" && (
                  <AdminOrders />
                )}

                {/* Reviews */}
                {activePage === "Reviews" && (
                  <Reviews />
                )}

                {/* Customers */}
                {activePage === "Customers" && (
                  <AdminCustomers />
                )}

                {/* Analytics */}
                {activePage === "Analytics" && (
                  <AdminAnalytics />
                )}

                {/* Settings */}
                {activePage === "Settings" && (
                  <AdminSettings
                    onLogout={() =>
                      setShowLogoutConfirm(true)
                    }
                  />
                )}

                {/* Policies */}
                {activePage === "Policies" && (
                  <PoliciesManagement />
                )}
{activePage === "Combo Offers" && <AdminCombos />}
              </>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
