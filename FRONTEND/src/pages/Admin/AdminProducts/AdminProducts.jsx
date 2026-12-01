
import { useEffect, useState } from "react";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuX,
  LuImage,
  LuSearch,
  LuRefreshCw,
  LuPackage,
  LuUpload,
  LuStar,
  LuLink,
} from "react-icons/lu";

const AdminProducts = ({
  showForm,
  fetchCategories,
  openAddForm,
  editingId,
  form,
  handleChange,
  categoryFetching,
  activeCategories = [],

  // Product gallery
  productImageFiles = [],
  setProductImageFiles,
  productImages = [],
  setProductImages,
  handleProductImageChange,

  // Description gallery
  descriptionImageFiles = [],
  setDescriptionImageFiles,
  descriptionImages = [],
  setDescriptionImages,
  handleDescriptionImageChange,

  loading,
  cancelEdit,
  handleSubmit,
  filteredProducts,
  products,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  getCategoryName,
  money,
  handleEdit,
  handleDelete,
}) => {
  const [filePreviews, setFilePreviews] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");

  // Description image states
  const [descriptionUrlInput, setDescriptionUrlInput] = useState("");
  const [descriptionUrlError, setDescriptionUrlError] = useState("");
  const [descriptionFilePreviews, setDescriptionFilePreviews] = useState([]);

  // PRODUCT FILE IMAGE PREVIEWS
  useEffect(() => {
    const urls = productImageFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setFilePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [productImageFiles]);

  // DESCRIPTION FILE IMAGE PREVIEWS
  useEffect(() => {
    const urls = descriptionImageFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setDescriptionFilePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [descriptionImageFiles]);

  // REMOVE SAVED / URL PRODUCT IMAGE
  const removeExistingImage = (index) => {
    setProductImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // REMOVE NEW PRODUCT IMAGE
  const removeNewImage = (index) => {
    setProductImageFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const totalImages = productImages.length + productImageFiles.length;
  const remainingImages = Math.max(0, 5 - totalImages);

  // ADD PRODUCT IMAGE THROUGH URL
  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();

    if (!url) {
      setImageUrlError("Please enter an image URL.");
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid URL");
      }
    } catch {
      setImageUrlError("Please enter a valid image URL.");
      return;
    }

    if (totalImages >= 5) {
      setImageUrlError("Maximum 5 product images are allowed.");
      return;
    }

    const alreadyExists = productImages.some(
      (image) => image.trim() === url
    );

    if (alreadyExists) {
      setImageUrlError("This image URL is already added.");
      return;
    }

    setProductImages((previous) => [...previous, url]);
    setImageUrlInput("");
    setImageUrlError("");
  };

  // ADD DESCRIPTION IMAGE THROUGH URL
  const handleAddDescriptionUrl = () => {
    const url = descriptionUrlInput.trim();

    if (!url) {
      setDescriptionUrlError("Please enter an image URL.");
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid URL");
      }
    } catch {
      setDescriptionUrlError("Please enter a valid image URL.");
      return;
    }

    const totalDescriptionImages =
      descriptionImages.length + descriptionImageFiles.length;

    if (totalDescriptionImages >= 10) {
      setDescriptionUrlError(
        "Maximum 10 description images are allowed."
      );
      return;
    }

    const alreadyExists = descriptionImages.some(
      (image) => image.trim() === url
    );

    if (alreadyExists) {
      setDescriptionUrlError("This image URL is already added.");
      return;
    }

    setDescriptionImages((previous) => [...previous, url]);
    setDescriptionUrlInput("");
    setDescriptionUrlError("");
  };

  // REMOVE DESCRIPTION URL IMAGE
  const removeDescriptionImage = (index) => {
    setDescriptionImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // REMOVE DESCRIPTION UPLOADED IMAGE
  const removeDescriptionFile = (index) => {
    setDescriptionImageFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // CANCEL FORM
  const handleCancel = () => {
    setImageUrlInput("");
    setImageUrlError("");
    setDescriptionUrlInput("");
    setDescriptionUrlError("");
    cancelEdit();
  };

  // COMBINE PRODUCT IMAGE PREVIEWS
  const allPreviews = [
    ...productImages.map((src, index) => ({
      src,
      key: `saved-${index}`,
      label: `Gallery image ${index + 1}`,
      remove: () => removeExistingImage(index),
    })),
    ...filePreviews.map((src, index) => ({
      src,
      key: `new-${index}`,
      label: productImageFiles[index]?.name || `New image ${index + 1}`,
      remove: () => removeNewImage(index),
    })),
  ];

  const totalDescriptionImages =
    descriptionImages.length + descriptionImageFiles.length;

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-800">
            Product Management
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Add, edit and manage your store products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchCategories?.()}
            disabled={categoryFetching}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50"
          >
            <LuRefreshCw
              size={17}
              className={categoryFetching ? "animate-spin" : ""}
            />
            Refresh Categories
          </button>

          {!showForm && (
            <button
              type="button"
              onClick={openAddForm}
              className="flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-700"
            >
              <LuPlus size={18} />
              Add Product
            </button>
          )}
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {editingId ? "Edit Product" : "Add New Product"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Manage product gallery and information.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
            >
              <LuX size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* TOP SPLIT LAYOUT */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">

              {/* LEFT: PRODUCT GALLERY */}
              <div className="space-y-4 rounded-2xl border border-pink-100 bg-white p-4 sm:p-5">

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-800">
                      Product Gallery
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                      Upload images or paste image URLs
                    </p>
                  </div>

                  <span className="rounded-full bg-pink-50 px-3 py-1.5 text-xs font-bold text-pink-600">
                    {totalImages}/5
                  </span>
                </div>

                {/* MAIN PREVIEW */}
                <div className="flex aspect-square max-h-[380px] items-center justify-center overflow-hidden rounded-xl border bg-gray-50">
                  {allPreviews.length > 0 ? (
                    <img
                      src={allPreviews[0].src}
                      alt="Main product"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-gray-300">
                      <LuImage size={48} className="mx-auto" />
                      <p className="mt-2 text-sm">
                        Product preview
                      </p>
                    </div>
                  )}
                </div>

                {/* THUMBNAILS */}
                {allPreviews.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {allPreviews.map((item, index) => (
                      <div
                        key={item.key}
                        className="relative h-16 w-16 overflow-hidden rounded-lg border-2 border-pink-100"
                      >
                        <img
                          src={item.src}
                          alt={item.label}
                          className="h-full w-full object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute inset-x-0 bottom-0 bg-pink-600 py-0.5 text-center text-[9px] font-bold text-white">
                            MAIN
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* UPLOAD PRODUCT IMAGES */}
                {remainingImages > 0 && (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-pink-200 bg-pink-50/40 p-5 text-center transition hover:border-pink-500 hover:bg-pink-50">
                    <LuUpload size={23} className="mb-2 text-pink-600" />

                    <span className="text-sm font-bold text-pink-600">
                      Upload Product Images
                    </span>

                    <span className="mt-1 text-xs text-gray-400">
                      Select {remainingImages} more image(s)
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      multiple
                      onChange={handleProductImageChange}
                      disabled={loading}
                      className="hidden"
                    />
                  </label>
                )}

                {/* ADD PRODUCT IMAGE THROUGH URL */}
                <div className="space-y-3 rounded-xl border border-pink-100 bg-pink-50/40 p-4">

                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-white p-2 text-pink-600">
                      <LuLink size={17} />
                    </div>

                    <div>
                      <h5 className="text-sm font-bold text-gray-800">
                        Add Image Using URL
                      </h5>
                      <p className="text-xs text-gray-500">
                        Paste a direct product image link.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => {
                        setImageUrlInput(e.target.value);
                        setImageUrlError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                      placeholder="https://example.com/product-image.jpg"
                      disabled={loading || remainingImages === 0}
                      className="min-w-0 flex-1 rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-pink-500 disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={loading || remainingImages === 0}
                      className="flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LuPlus size={17} />
                      Add URL
                    </button>
                  </div>

                  {imageUrlError && (
                    <p className="text-xs font-medium text-red-500">
                      {imageUrlError}
                    </p>
                  )}

                  <p className="text-xs text-gray-400">
                    Maximum 5 images in total, including uploaded images
                    and URLs.
                  </p>
                </div>

                {/* REMOVE PRODUCT IMAGE CONTROLS */}
                {allPreviews.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                      Selected Images
                    </p>

                    {allPreviews.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <LuImage
                            size={15}
                            className="shrink-0 text-pink-500"
                          />
                          <span className="truncate text-xs text-gray-600">
                            {item.label}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={item.remove}
                          disabled={loading}
                          className="shrink-0 rounded-md p-1 text-red-500 hover:bg-red-50"
                          title="Remove image"
                        >
                          <LuX size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {totalImages === 0 && (
                  <p className="text-center text-xs text-gray-400">
                    No images selected yet.
                  </p>
                )}

                <div className="flex items-start gap-2 rounded-lg bg-pink-50/60 p-3 text-xs text-gray-500">
                  <LuStar
                    size={15}
                    className="mt-0.5 shrink-0 text-pink-500"
                  />
                  <p>
                    The first image is used as the main product image in
                    your store. You can mix uploaded images and image URLs.
                  </p>
                </div>
              </div>

              {/* RIGHT: BASIC DETAILS */}
              <div className="space-y-5 rounded-2xl border border-pink-100 bg-white p-4 sm:p-5">

                <div>
                  <h4 className="font-bold text-gray-800">
                    Basic Product Details
                  </h4>
                  <p className="mt-1 text-xs text-gray-500">
                    Essential information displayed to customers.
                  </p>
                </div>

                {/* NAME */}
                <label className="block space-y-2 text-sm font-semibold">
                  Product Name *
                  <input
                    type="text"
                    name="name"
                    value={form.name || ""}
                    onChange={handleChange}
                    placeholder="e.g. Vitamin C Face Serum"
                    required
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                {/* BRAND */}
                <label className="block space-y-2 text-sm font-semibold">
                  Brand
                  <input
                    type="text"
                    name="brand"
                    value={form.brand || ""}
                    onChange={handleChange}
                    placeholder="e.g. Dot & Key, Minimalist"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* PRICE */}
                  <label className="space-y-2 text-sm font-semibold">
                    Price (₹) *
                    <input
                      type="number"
                      name="price"
                      value={form.price || ""}
                      onChange={handleChange}
                      placeholder="Enter price"
                      min="0"
                      required
                      className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                    />
                  </label>

                  {/* DISCOUNT */}
                  <label className="space-y-2 text-sm font-semibold">
                    Discount (%)
                    <input
                      type="number"
                      name="discountPercentage"
                      value={form.discountPercentage ?? 0}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                    />
                  </label>

                  {/* CATEGORY */}
                  <label className="space-y-2 text-sm font-semibold">
                    Category *
                    <select
                      name="category"
                      value={form.category || ""}
                      onChange={handleChange}
                      required
                      disabled={categoryFetching}
                      className="w-full rounded-xl border bg-white px-4 py-3 font-normal outline-none focus:border-pink-500"
                    >
                      <option value="">
                        {categoryFetching ? "Loading..." : "Select Category"}
                      </option>

                      {activeCategories.map((category) => (
                        <option key={category._id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {!categoryFetching && activeCategories.length === 0 && (
                      <p className="text-xs font-normal text-red-500">
                        Add an active category first.
                      </p>
                    )}
                  </label>

                  {/* STOCK */}
                  <label className="space-y-2 text-sm font-semibold">
                    Stock *
                    <input
                      type="number"
                      name="stock"
                      value={form.stock ?? ""}
                      onChange={handleChange}
                      placeholder="Enter stock"
                      min="0"
                      required
                      className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* ADDITIONAL PRODUCT INFORMATION */}
            <div className="space-y-5 rounded-2xl border border-pink-100 bg-white p-4 sm:p-5">

              <div>
                <h4 className="font-bold text-gray-800">
                  Additional Product Information
                </h4>
                <p className="mt-1 text-xs text-gray-500">
                  Add details to help customers understand your product.
                </p>
              </div>

              {/* DESCRIPTION TEXT */}
              <label className="block space-y-2 text-sm font-semibold">
                Description
                <textarea
                  name="description"
                  value={form.description || ""}
                  onChange={handleChange}
                  placeholder="Write a detailed product description..."
                  rows={4}
                  className="w-full resize-y rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                />
              </label>

              {/* DESCRIPTION IMAGES */}
              <div className="space-y-4 rounded-xl border border-pink-100 bg-pink-50/30 p-4">

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="flex items-center gap-2 font-bold text-gray-800">
                      <LuImage size={17} className="text-pink-600" />
                      Description Images
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                      Add detailed product images, ingredients, benefits,
                      shades and usage information.
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-pink-600">
                    {totalDescriptionImages}/10
                  </span>
                </div>

                {/* DESCRIPTION IMAGE URL */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <LuLink size={16} className="text-pink-600" />
                    <span className="text-sm font-semibold text-gray-700">
                      Add Image Using URL
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      value={descriptionUrlInput}
                      onChange={(e) => {
                        setDescriptionUrlInput(e.target.value);
                        setDescriptionUrlError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddDescriptionUrl();
                        }
                      }}
                      placeholder="https://example.com/description-image.jpg"
                      disabled={loading || totalDescriptionImages >= 10}
                      className="min-w-0 flex-1 rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-pink-500 disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={handleAddDescriptionUrl}
                      disabled={loading || totalDescriptionImages >= 10}
                      className="flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LuPlus size={17} />
                      Add URL
                    </button>
                  </div>

                  {descriptionUrlError && (
                    <p className="text-xs font-medium text-red-500">
                      {descriptionUrlError}
                    </p>
                  )}
                </div>

                {/* DESCRIPTION IMAGE FILE UPLOAD */}
                {totalDescriptionImages < 10 && (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-pink-200 bg-white p-5 text-center transition hover:border-pink-500 hover:bg-pink-50">
                    <LuUpload size={23} className="mb-2 text-pink-600" />

                    <span className="text-sm font-bold text-pink-600">
                      Upload Description Images
                    </span>

                    <span className="mt-1 text-xs text-gray-400">
                      Select multiple images · Maximum 10
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      multiple
                      onChange={handleDescriptionImageChange}
                      disabled={loading}
                      className="hidden"
                    />
                  </label>
                )}

                {/* DESCRIPTION IMAGE PREVIEWS */}
                {totalDescriptionImages > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                      Selected Description Images
                    </p>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {/* EXISTING / URL IMAGES */}
                      {descriptionImages.map((url, index) => (
                        <div
                          key={`description-${index}`}
                          className="relative overflow-hidden rounded-xl border bg-white"
                        >
                          <img
                            src={url}
                            alt={`Description ${index + 1}`}
                            className="h-28 w-full object-cover"
                          />

                          <span className="absolute bottom-2 left-2 rounded-md bg-gray-900/70 px-2 py-1 text-[10px] font-bold text-white">
                            Image {index + 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeDescriptionImage(index)}
                            disabled={loading}
                            className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-500 shadow hover:bg-red-50"
                            title="Remove image"
                          >
                            <LuX size={15} />
                          </button>
                        </div>
                      ))}

                      {/* NEW FILE IMAGES */}
                      {descriptionFilePreviews.map((url, index) => (
                        <div
                          key={`description-file-${index}`}
                          className="relative overflow-hidden rounded-xl border bg-white"
                        >
                          <img
                            src={url}
                            alt={
                              descriptionImageFiles[index]?.name ||
                              `New description image ${index + 1}`
                            }
                            className="h-28 w-full object-cover"
                          />

                          <span className="absolute bottom-2 left-2 rounded-md bg-gray-900/70 px-2 py-1 text-[10px] font-bold text-white">
                            New Image
                          </span>

                          <button
                            type="button"
                            onClick={() => removeDescriptionFile(index)}
                            disabled={loading}
                            className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-500 shadow hover:bg-red-50"
                            title="Remove image"
                          >
                            <LuX size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {totalDescriptionImages === 0 && (
                  <p className="py-2 text-center text-xs text-gray-400">
                    No description images added yet.
                  </p>
                )}

                <p className="text-xs text-gray-400">
                  Maximum 10 images. You can mix image URLs and uploaded files.
                </p>
              </div>

              {/* BENEFITS */}
              <label className="block space-y-2 text-sm font-semibold">
                Key Benefits
                <textarea
                  name="keyBenefits"
                  value={form.keyBenefits || ""}
                  onChange={handleChange}
                  placeholder={"Enter each benefit on a new line:\nHydrates and nourishes skin\nImproves skin texture\nHelps maintain skin barrier"}
                  rows={4}
                  className="w-full resize-y rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                />
                <p className="text-xs font-normal text-gray-400">
                  Enter each benefit on a separate line.
                </p>
              </label>

              {/* HOW TO USE + INGREDIENTS */}
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-semibold">
                  How to Use
                  <textarea
                    name="howToUse"
                    value={form.howToUse || ""}
                    onChange={handleChange}
                    placeholder="Explain how customers should use this product..."
                    rows={4}
                    className="w-full resize-y rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <label className="space-y-2 text-sm font-semibold">
                  Ingredients
                  <textarea
                    name="ingredients"
                    value={form.ingredients || ""}
                    onChange={handleChange}
                    placeholder="Enter product ingredients..."
                    rows={4}
                    className="w-full resize-y rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>
              </div>

              {/* OTHER DETAILS */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                <label className="space-y-2 text-sm font-semibold">
                  Skin Type
                  <input
                    type="text"
                    name="skinType"
                    value={form.skinType || ""}
                    onChange={handleChange}
                    placeholder="e.g. All Skin Types"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <label className="space-y-2 text-sm font-semibold">
                  Skin Concern
                  <input
                    type="text"
                    name="concern"
                    value={form.concern || ""}
                    onChange={handleChange}
                    placeholder="e.g. Acne, Pigmentation"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <label className="space-y-2 text-sm font-semibold">
                  Formulation
                  <input
                    type="text"
                    name="formulation"
                    value={form.formulation || ""}
                    onChange={handleChange}
                    placeholder="e.g. Serum, Gel, Cream"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <label className="space-y-2 text-sm font-semibold">
                  Quantity
                  <input
                    type="text"
                    name="quantity"
                    value={form.quantity || ""}
                    onChange={handleChange}
                    placeholder="e.g. 30 ml, 100 g"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>

                <label className="space-y-2 text-sm font-semibold">
                  Country of Origin
                  <input
                    type="text"
                    name="countryOfOrigin"
                    value={form.countryOfOrigin || ""}
                    onChange={handleChange}
                    placeholder="e.g. India"
                    className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-pink-500"
                  />
                </label>
              </div>
            </div>

            {/* FORM BUTTONS */}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={loading || totalImages > 5 || totalDescriptionImages > 10}
                className="flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Uploading / Saving..."
                  : editingId
                    ? "Update Product"
                    : "Save Product"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="rounded-xl border px-6 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* PRODUCT LIST */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-gray-800">All Products</h3>
            <p className="mt-1 text-sm text-gray-400">
              {products.length} products found
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <LuPackage size={18} />
            Product Inventory
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <LuSearch
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none focus:border-pink-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-pink-500"
          >
            <option value="All">All Categories</option>

            {[...new Set(
              products
                .map((product) => getCategoryName(product.category))
                .filter(Boolean)
            )].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* PRODUCTS TABLE */}
        {filteredProducts.length === 0 ? (
          <div className="py-14 text-center">
            <LuPackage size={42} className="mx-auto text-gray-300" />

            <p className="mt-3 font-semibold text-gray-600">
              No products found
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Add a product or change your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                  <th className="px-4 py-4">Product</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Price</th>
                  <th className="px-4 py-4">Stock</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const hasDiscount =
                    Number(product.discountPercentage) > 0;

                  const displayPrice = hasDiscount
                    ? Number(
                        product.discountPrice ??
                        (
                          product.price -
                          (product.price * product.discountPercentage) / 100
                        )
                      )
                    : Number(product.price || 0);

                  const galleryCount =
                    Array.isArray(product.images) && product.images.length > 0
                      ? product.images.length
                      : product.image
                        ? 1
                        : 0;

                  return (
                    <tr
                      key={product._id}
                      className="border-b last:border-0 hover:bg-pink-50/30"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {product.image || product.images?.[0] ? (
                            <img
                              src={product.image || product.images?.[0]}
                              alt={product.name}
                              className="h-12 w-12 rounded-xl border object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50">
                              <LuImage className="text-pink-500" />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-800">
                              {product.name}
                            </p>

                            <p className="mt-1 max-w-[180px] truncate text-xs text-gray-400">
                              {product.brand || product.description}
                            </p>

                            {galleryCount > 1 && (
                              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-pink-600">
                                <LuImage size={12} />
                                {galleryCount} images
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {getCategoryName(product.category) || "—"}
                      </td>

                      <td className="px-4 py-4 text-sm">
                        <div className="space-y-1">
                          <p className="font-bold text-gray-800">
                            {money(displayPrice)}
                          </p>

                          {hasDiscount && (
                            <>
                              <p className="text-xs text-gray-400 line-through">
                                {money(Number(product.price || 0))}
                              </p>

                              <span className="inline-block rounded-full bg-pink-100 px-2 py-1 text-xs font-semibold text-pink-600">
                                {product.discountPercentage}% OFF
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm font-semibold">
                        {product.stock ?? 0}
                      </td>

                      <td className="px-4 py-4">
                        {Number(product.stock || 0) <= 5 ? (
                          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                            Low Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            title="Edit Product"
                            className="rounded-lg border border-pink-200 p-2 text-pink-600 transition hover:bg-pink-50"
                          >
                            <LuPencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product._id)}
                            title="Delete Product"
                            className="rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50"
                          >
                            <LuTrash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminProducts;
