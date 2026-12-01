
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  LuHeart,
  LuShoppingCart,
  LuStar,
  LuArrowLeft,
  LuChevronLeft,
  LuChevronRight,
  LuTruck,
  LuShieldCheck,
  LuPackage,
  LuPlus,
  LuMinus,
  LuZoomIn,
  LuCheck,
} from "react-icons/lu";
import { toast } from "react-toastify";

import { addToCart } from "../pages/services/cart";

import {
  getWishlist,
  removeFromWishlist,
  addToWishlist,
  addToWishlistAPI,
  removeFromWishlistAPI,
} from "../pages/services/wishlist";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
function ProductAccordion({ title, isOpen, onToggle, children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-pink-100 bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="group flex w-full items-center justify-between px-4 py-4 text-left transition-all duration-300 hover:bg-pink-50"
      >
        <span className="font-semibold text-gray-800 transition-colors group-hover:text-pink-600">
          {title}
        </span>

        <span className="text-xl text-pink-500 transition-transform duration-300">
          {isOpen ? "−" : "+"}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-pink-50 px-4 py-4 text-sm leading-7 text-gray-600">
          {children}
        </div>
      )}
    </div>
  );
}
function ProductDetails() {
  const { id } = useParams();
  const touchStartX = useRef(0);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
const [showHowToUse, setShowHowToUse] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState(getWishlist());
const [showDescription, setShowDescription] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

const [showBenefits, setShowBenefits] = useState(false);
const [showIngredients, setShowIngredients] = useState(false);
const [showDescriptionImages, setShowDescriptionImages] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [showImagePreview, setShowImagePreview] = useState(false);

  const [hasReviewed, setHasReviewed] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [myReview, setMyReview] = useState(null);
  const [editingReview, setEditingReview] = useState(false);

  const token = localStorage.getItem("token");

  // IMAGE URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "object") {
      image =
        image.url ||
        image.secure_url ||
        image.image ||
        image.src ||
        "";
    }

    if (typeof image !== "string") return "";

    if (image.startsWith("http")) return image;

    if (image.startsWith("/")) {
      return `${import.meta.env.VITE_API_URL}${image}`;
    }

    return image;
  };

  // PRODUCT IMAGES
  const getProductImages = (item) => {
    if (!item) return [];

    const images = [
      ...(Array.isArray(item.images) ? item.images : []),
      item.image,
    ];

    return images
      .map(getImageUrl)
      .filter(Boolean)
      .filter((image, index, arr) => arr.indexOf(image) === index);
  };

  // FETCH PRODUCT
  const fetchProduct = async () => {
    try {
      const response = await fetch(`${API_URL}/products/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product not found");
      }

      const currentProduct = data.product;

      setProduct(currentProduct);

      const images = getProductImages(currentProduct);
      setSelectedImage(images[0] || "");
      setShowImagePreview(false);
    } catch (error) {
      console.error("Product fetch error:", error);
      setProduct(null);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH RELATED PRODUCTS
  const fetchRelatedProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();

      if (!response.ok) return;

      const allProducts = Array.isArray(data)
        ? data
        : data.products || [];

      const currentCategory =
        typeof product?.category === "object"
          ? product.category?._id || product.category?.name
          : product?.category;

      const related = allProducts.filter((item) => {
        if (String(item._id) === String(id)) return false;

        const itemCategory =
          typeof item.category === "object"
            ? item.category?._id || item.category?.name
            : item.category;

        return (
          !currentCategory ||
          !itemCategory ||
          String(itemCategory) === String(currentCategory)
        );
      });

      setRelatedProducts(related.slice(0, 8));
    } catch (error) {
      console.error("Related products error:", error);
    }
  };

  // FETCH REVIEWS
  const fetchReviews = async () => {
    try {
      const response = await fetch(`${API_URL}/reviews/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reviews");
      }

      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setTotalReviews(data.totalReviews || 0);
    } catch (error) {
      console.error("Fetch reviews error:", error);
    }
  };

  // REVIEW ELIGIBILITY
  const checkReviewEligibility = async () => {
    if (!token) {
      setHasReviewed(false);
      setCanReview(false);
      setMyReview(null);
      return;
    }

    try {
      const reviewResponse = await fetch(
        `${API_URL}/reviews/${id}/my-review`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (reviewResponse.ok) {
        const reviewData = await reviewResponse.json();

        setMyReview(reviewData.review || null);
        setHasReviewed(Boolean(reviewData.hasReviewed));
      } else {
        setMyReview(null);
        setHasReviewed(false);
      }

      const response = await fetch(`${API_URL}/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();

      const orders = Array.isArray(data)
        ? data
        : data.orders || [];

      const deliveredOrder = orders.some(
        (order) =>
          order.orderStatus === "Delivered" &&
          order.items?.some(
            (item) =>
              String(item.product?._id || item.product) === String(id)
          )
      );

      setCanReview(deliveredOrder);
    } catch (error) {
      console.error("Review eligibility error:", error);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setReviews([]);
    setRelatedProducts([]);
setShowDescription(false);
    setHasReviewed(false);
    setCanReview(false);
    setMyReview(null);

    setEditingReview(false);
    setRating(0);
    setComment("");
    setSelectedImage("");
    setShowImagePreview(false);
    setQuantity(1);

    fetchProduct();
    fetchReviews();
    checkReviewEligibility();
  }, [id]);

  // RELATED PRODUCTS AFTER PRODUCT LOAD
  useEffect(() => {
    if (product) {
      fetchRelatedProducts();
    }
  }, [product]);

  // WISHLIST
  const handleWishlist = async () => {
    if (!product) return;

    const productId = String(product._id);

    const alreadyAdded = wishlist.some(
      (item) =>
        String(item._id || item.id || item.productId) === productId
    );

    try {
      if (token) {
        const updated = alreadyAdded
          ? await removeFromWishlistAPI(productId)
          : await addToWishlistAPI(productId);

        const normalized = (Array.isArray(updated) ? updated : []).map(
          (item) => ({
            ...item,
            id: String(item._id || item.id || ""),
          })
        );

        localStorage.setItem(
          "glowWishlist",
          JSON.stringify(normalized)
        );

        setWishlist(normalized);
        window.dispatchEvent(new Event("wishlistUpdated"));
      } else {
        if (alreadyAdded) {
          removeFromWishlist(productId);
        } else {
          addToWishlist({
            ...product,
            id: productId,
          });
        }

        setWishlist(getWishlist());
      }

      toast.success(
        alreadyAdded
          ? "Removed from wishlist"
          : "Added to wishlist"
      );
    } catch (error) {
      toast.error(error.message || "Wishlist update failed");
    }
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (!product) return;

    if (Number(product.stock) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    addToCart({
      ...product,
      id: String(product._id),
      category:
        typeof product.category === "object"
          ? product.category?.name
          : product.category,
      image: activeImage,
      images: galleryImages,
      quantity,
    });

    toast.success("Product added to cart");
  };

  // IMAGE SLIDER
  const changeImage = (direction) => {
    if (galleryImages.length <= 1) return;

    const currentIndex = galleryImages.indexOf(activeImage);
    const nextIndex =
      (currentIndex + direction + galleryImages.length) %
      galleryImages.length;

    setSelectedImage(galleryImages[nextIndex]);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (Math.abs(difference) > 45) {
      changeImage(difference > 0 ? 1 : -1);
    }
  };

  // SUBMIT / UPDATE REVIEW
  const handleSubmitReview = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error("Please login to write a review");
      return;
    }

    if (!rating) {
      toast.error("Please select a star rating");
      return;
    }

    if (comment.trim().length < 5) {
      toast.error("Review must contain at least 5 characters");
      return;
    }

    try {
      setSubmitting(true);

      const isEditing = Boolean(editingReview && myReview?._id);

      const response = await fetch(
        isEditing
          ? `${API_URL}/reviews/${myReview._id}`
          : `${API_URL}/reviews`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: id,
            rating,
            comment: comment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save review");
      }

      toast.success(
        isEditing
          ? "Review updated! Waiting for admin approval."
          : "Review submitted successfully!"
      );

      setRating(0);
      setComment("");
      setEditingReview(false);

      await Promise.all([
        fetchReviews(),
        checkReviewEligibility(),
      ]);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fffafd]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-pink-100 border-t-pink-500" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading your product...
          </p>
        </div>
      </div>
    );
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <LuPackage size={45} className="text-pink-300" />

        <h2 className="mt-4 text-2xl font-bold text-gray-900">
          Product not found
        </h2>

        <Link
          to="/featured-products"
          className="mt-5 rounded-full bg-pink-500 px-6 py-3 font-semibold text-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const galleryImages = getProductImages(product);
  const activeImage = selectedImage || galleryImages[0] || "";

  const discountPrice =
    Number(product.discountPercentage) > 0
      ? product.discountPrice ??
        Number(product.price) -
          (Number(product.price) * Number(product.discountPercentage)) / 100
      : product.price;

  const isWishlisted = wishlist.some(
    (item) =>
      String(item._id || item.id || item.productId) ===
      String(product._id)
  );

  const stock = Number(product.stock) || 0;

  const categoryName =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  const formatPrice = (price) =>
    Number(price).toLocaleString("en-IN");

  return (
    <section className="min-h-screen bg-[#fffafd] pb-28 md:pb-12">

      {/* TOP NAVIGATION */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <Link
          to="/featured-products"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-pink-600"
        >
          <LuArrowLeft size={17} />
          Continue Shopping
        </Link>
      </div>

      <div className="mx-auto mt-5 max-w-7xl px-0 sm:px-6 lg:px-8">

        {/* ================================= */}
        {/* PRODUCT IMAGE GALLERY - TOP */}
        {/* ================================= */}

        <div className="relative overflow-hidden bg-white md:rounded-3xl md:border md:border-pink-100">

          {/* IMAGE AREA */}
          <div
            className="group relative flex aspect-square w-full items-center justify-center overflow-hidden bg-white sm:aspect-[16/10] md:aspect-[16/9] lg:aspect-[16/8]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                onClick={() => setShowImagePreview(true)}
                className="h-full w-full cursor-zoom-in object-contain p-4 transition duration-500 md:p-8"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <LuPackage size={55} />
                <span className="text-sm">Product image unavailable</span>
              </div>
            )}

            {/* WISHLIST */}
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Add to wishlist"
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-pink-100 bg-white shadow-md transition hover:scale-105"
            >
              <LuHeart
                size={21}
                className={isWishlisted ? "text-pink-600" : "text-gray-600"}
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>

            {/* ZOOM */}
            {activeImage && (
              <button
                type="button"
                onClick={() => setShowImagePreview(true)}
                className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-gray-600 shadow-sm"
              >
                <LuZoomIn size={15} />
                View Image
              </button>
            )}

            {/* PREVIOUS IMAGE */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => changeImage(-1)}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-100 bg-white/90 text-gray-700 shadow-sm transition hover:bg-pink-50"
                >
                  <LuChevronLeft size={23} />
                </button>

                <button
                  type="button"
                  onClick={() => changeImage(1)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-100 bg-white/90 text-gray-700 shadow-sm transition hover:bg-pink-50"
                >
                  <LuChevronRight size={23} />
                </button>
              </>
            )}
          </div>

          {/* IMAGE COUNTER */}
          {galleryImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-gray-900/70 px-4 py-1.5 text-xs font-medium text-white md:bottom-6">
              {galleryImages.indexOf(activeImage) + 1} / {galleryImages.length}
            </div>
          )}

          {/* THUMBNAILS */}
          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto border-t border-gray-100 px-4 py-4 scrollbar-hide md:justify-center">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 transition sm:h-20 sm:w-20 ${
                    activeImage === image
                      ? "border-pink-500 shadow-sm"
                      : "border-gray-100 hover:border-pink-200"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} image ${index + 1}`}
                    className="h-full w-full rounded-lg object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ================================= */}
        {/* PRODUCT CONTENT - BELOW IMAGES */}
        {/* ================================= */}

        <div className="mt-3 space-y-3">

          {/* MAIN PRODUCT INFORMATION */}
          <div className="bg-white px-4 py-6 md:rounded-2xl md:border md:border-pink-100 md:px-7">

            {/* BRAND AND CATEGORY */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                {product.brand && (
                  <p className="text-sm font-bold uppercase tracking-wider text-pink-600">
                    {product.brand}
                  </p>
                )}

                {categoryName && (
                  <p className="mt-1 text-xs text-gray-400">
                    {categoryName}
                  </p>
                )}
              </div>

              {stock > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                  <LuCheck size={13} />
                  In Stock
                </span>
              ) : (
                <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                  Out of Stock
                </span>
              )}
            </div>

            {/* PRODUCT NAME */}
            <h1 className="mt-3 text-xl font-bold leading-8 text-gray-900 sm:text-2xl md:text-3xl">
              {product.name}
            </h1>

            {/* RATINGS */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-sm font-semibold text-white">
                {averageRating.toFixed(1)}
                <LuStar size={13} fill="currentColor" />
              </div>

              <span className="text-sm text-gray-500">
                {totalReviews} Ratings & Reviews
              </span>

              {totalReviews > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("customer-reviews")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                  className="text-xs font-semibold text-pink-600"
                >
                  Read Reviews
                </button>
              )}
            </div>

            <div className="my-5 border-t border-gray-100" />

            {/* PRICE */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-gray-900">
                ₹{formatPrice(discountPrice)}
              </span>

              {Number(product.discountPercentage) > 0 && (
                <>
                  <span className="text-base text-gray-400 line-through">
                    ₹{formatPrice(product.price)}
                  </span>

                  <span className="rounded-md bg-green-50 px-2.5 py-1 text-sm font-bold text-green-700">
                    {product.discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Inclusive of all taxes
            </p>

            {/* DELIVERY INFORMATION */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-pink-50/70 p-3">
                <LuTruck size={21} className="shrink-0 text-pink-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Delivery Available
                  </p>
                  <p className="text-xs text-gray-500">
                    Delivery charges at checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-pink-50/70 p-3">
                <LuShieldCheck size={21} className="shrink-0 text-pink-600" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Secure Shopping
                  </p>
                  <p className="text-xs text-gray-500">
                    Shop confidently with Glow Cart
                  </p>
                </div>
              </div>
            </div>

            {/* STOCK QUANTITY */}
            <p className="mt-5 text-sm text-gray-600">
              {stock > 0
                ? `${stock} units available`
                : "Currently unavailable"}
            </p>

            {/* QUANTITY */}
            <div className="mt-5 flex items-center justify-between sm:justify-start sm:gap-8">
              <span className="text-sm font-semibold text-gray-800">
                Select Quantity
              </span>

              <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.max(1, prev - 1))
                  }
                  disabled={quantity <= 1}
                  className="p-2.5 text-gray-700 hover:bg-pink-50 disabled:opacity-40"
                >
                  <LuMinus size={16} />
                </button>

                <span className="min-w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(stock, prev + 1)
                    )
                  }
                  disabled={quantity >= stock}
                  className="p-2.5 text-gray-700 hover:bg-pink-50 disabled:opacity-40"
                >
                  <LuPlus size={16} />
                </button>
              </div>
            </div>

            {/* DESKTOP CART BUTTONS */}
            <div className="mt-6 hidden gap-3 sm:flex">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock <= 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-pink-500 px-6 py-4 font-semibold text-white transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <LuShoppingCart size={19} />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className="flex items-center justify-center gap-2 rounded-xl border border-pink-200 px-6 py-4 font-semibold text-pink-600 transition hover:bg-pink-50"
              >
                <LuHeart
                  size={19}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
                {isWishlisted ? "Wishlisted" : "Wishlist"}
              </button>
            </div>
          </div>

          {/* ================================= */}
          {/* PRODUCT DESCRIPTION */}
          {/* ================================= */}
{/* Product Description */}
<div className="mt-6 space-y-3">

  {/* Product Description */}
  {product.description && (
    <ProductAccordion
      title="Product Description"
      isOpen={showDescription}
      onToggle={() => setShowDescription((prev) => !prev)}
    >
      <p>{product.description}</p>
    </ProductAccordion>
  )}
  {/* How to Use */}
{product.howToUse && (
  <ProductAccordion
    title="How to Use"
    isOpen={showHowToUse}
    onToggle={() => setShowHowToUse((prev) => !prev)}
  >
    <p className="whitespace-pre-line">{product.howToUse}</p>
  </ProductAccordion>
)}

  {/* Key Benefits */}
  {product.keyBenefits?.length > 0 && (
    <ProductAccordion
      title="Key Benefits"
      isOpen={showBenefits}
      onToggle={() => setShowBenefits((prev) => !prev)}
    >
      <ul className="list-disc space-y-2 pl-5">
        {product.keyBenefits.map((benefit, index) => (
          <li key={index}>{benefit}</li>
        ))}
      </ul>
    </ProductAccordion>
  )}

  {/* Ingredients */}
  {product.ingredients && (
    <ProductAccordion
      title="Ingredients"
      isOpen={showIngredients}
      onToggle={() => setShowIngredients((prev) => !prev)}
    >
      <p>{product.ingredients}</p>
    </ProductAccordion>
  )}

  {/* Description Images */}
  {product.descriptionImages?.length > 0 && (
    <ProductAccordion
      title="Product Details & Images"
      isOpen={showDescriptionImages}
      onToggle={() => setShowDescriptionImages((prev) => !prev)}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {product.descriptionImages.map((image, index) => {
          const imageUrl = getImageUrl(image);

          return imageUrl ? (
            <img
              key={index}
              src={imageUrl}
              alt={`${product.name} details ${index + 1}`}
              className="h-auto w-full rounded-xl object-contain"
            />
          ) : null;
        })}
      </div>
    </ProductAccordion>
  )}

</div>

          {/* KEY BENEFITS */}
          {Array.isArray(product.keyBenefits) &&
            product.keyBenefits.length > 0 && (
              <div className="bg-white px-4 py-6 md:rounded-2xl md:border md:border-pink-100 md:px-7">
                <h2 className="text-lg font-bold text-gray-900">
                  Key Benefits
                </h2>

                <div className="mt-4 space-y-3">
                  {product.keyBenefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-100 text-xs font-bold text-pink-600">
                        <LuCheck size={13} />
                      </span>

                      <p className="text-sm leading-6 text-gray-600">
                        {typeof benefit === "string"
                          ? benefit
                          : benefit.title || benefit.name || ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}


         

          {/* PRODUCT SPECIFICATIONS */}
          <div className="bg-white px-4 py-6 md:rounded-2xl md:border md:border-pink-100 md:px-7">
            <h2 className="text-lg font-bold text-gray-900">
              Product Information
            </h2>

            <div className="mt-2 h-1 w-12 rounded-full bg-pink-500" />

            <div className="mt-5 divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-100">
              {[
                { label: "Brand", value: product.brand },
                { label: "Category", value: categoryName },
                { label: "Skin Type", value: product.skinType },
                { label: "Skin Concern", value: product.concern },
                { label: "Formulation", value: product.formulation },
                { label: "Quantity", value: product.quantity },
                { label: "Country of Origin", value: product.countryOfOrigin },
                { label: "Availability", value: stock > 0 ? "In Stock" : "Out of Stock" },
              ]
                .filter((item) => item.value)
                .map((item, index) => (
                  <div
                    key={item.label}
                    className={`grid grid-cols-2 gap-3 px-4 py-3.5 text-sm ${
                      index % 2 === 0 ? "bg-pink-50/40" : "bg-white"
                    }`}
                  >
                    <span className="font-semibold text-gray-800">
                      {item.label}
                    </span>

                    <span className="break-words text-gray-600">
                      {item.value}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* ================================= */}
        {/* RELATED PRODUCTS */}
        {/* ================================= */}

        {relatedProducts.length > 0 && (
          <div className="mt-4 bg-white px-4 py-7 md:rounded-2xl md:border md:border-pink-100 md:px-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  You May Also Like
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Discover more products from Glow Cart
                </p>
              </div>

              <Link
                to="/featured-products"
                className="shrink-0 text-xs font-semibold text-pink-600 hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => {
                const itemImages = getProductImages(item);
                const itemPrice =
                  Number(item.discountPercentage) > 0
                    ? item.discountPrice ??
                      Number(item.price) -
                        (Number(item.price) *
                          Number(item.discountPercentage)) /
                          100
                    : item.price;

                return (
                  <Link
                    key={item._id}
                    to={`/product/${item._id}`}
                    className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg"
                  >
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#fffafd] p-3">
                      {itemImages[0] ? (
                        <img
                          src={itemImages[0]}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <LuPackage size={35} className="text-pink-200" />
                      )}

                      {Number(item.discountPercentage) > 0 && (
                        <span className="absolute left-2 top-2 rounded-md bg-pink-500 px-2 py-1 text-[10px] font-bold text-white">
                          {item.discountPercentage}% OFF
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      {item.brand && (
                        <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-pink-600">
                          {item.brand}
                        </p>
                      )}

                      <h3 className="mt-1 line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-gray-800">
                        {item.name}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          ₹{formatPrice(itemPrice)}
                        </span>

                        {Number(item.discountPercentage) > 0 && (
                          <span className="text-[10px] text-gray-400 line-through">
                            ₹{formatPrice(item.price)}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-xs font-semibold text-pink-600">
                        View Details →
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================= */}
        {/* CUSTOMER REVIEWS */}
        {/* ================================= */}

        <div
          id="customer-reviews"
          className="mt-4 bg-white px-4 py-8 md:rounded-2xl md:border md:border-pink-100 md:px-7"
        >
          <h2 className="text-xl font-bold text-gray-900">
            Ratings & Customer Reviews
          </h2>

          {/* AVERAGE RATING */}
          <div className="mt-6 flex flex-wrap items-center gap-5 rounded-xl bg-pink-50/60 p-5">
            <div>
              <span className="text-4xl font-bold text-gray-900">
                {averageRating.toFixed(1)}
              </span>

              <div className="mt-2 flex gap-1 text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <LuStar
                    key={star}
                    size={18}
                    fill={
                      star <= Math.round(averageRating)
                        ? "currentColor"
                        : "none"
                    }
                  />
                ))}
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {totalReviews} Reviews
              </p>
            </div>

            <div className="min-w-[180px] flex-1">
              <p className="text-sm font-semibold text-gray-800">
                Customer feedback
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Ratings and experiences shared by Glow Cart customers.
              </p>
            </div>
          </div>

          {/* WRITE / EDIT REVIEW */}
          <div className="mt-7 rounded-xl border border-pink-100 bg-[#fffafd] p-4 sm:p-6">
            <h3 className="text-lg font-bold text-gray-900">
              {editingReview ? "Edit Your Review" : "Write a Review"}
            </h3>

            {!token ? (
              <p className="mt-4 text-sm text-gray-600">
                Please{" "}
                <Link
                  to="/login"
                  className="font-semibold text-pink-600"
                >
                  Login
                </Link>{" "}
                to write a review.
              </p>
            ) : hasReviewed && myReview && !editingReview ? (
              <div className="mt-5 rounded-xl border border-pink-100 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-semibold text-gray-900">
                    Your Submitted Review
                  </h4>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      myReview.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : myReview.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {myReview.status || "pending"}
                  </span>
                </div>

                <div className="mt-3 flex gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <LuStar
                      key={star}
                      size={20}
                      fill={
                        star <= myReview.rating
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {myReview.comment}
                </p>

                {myReview.adminReply && (
                  <div className="mt-4 rounded-xl border-l-4 border-pink-400 bg-pink-50 p-4">
                    <p className="font-semibold text-pink-700">
                      Response from Glow Cart
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      {myReview.adminReply}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setRating(myReview.rating);
                    setComment(myReview.comment);
                    setEditingReview(true);
                  }}
                  className="mt-5 rounded-xl bg-pink-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-600"
                >
                  Edit Your Review
                </button>
              </div>
            ) : !hasReviewed && !canReview ? (
              <p className="mt-4 text-sm leading-6 text-gray-600">
                You can review this product after your order has been delivered.
              </p>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-5">
                <label className="text-sm font-semibold text-gray-700">
                  Your Rating
                </label>

                <div className="my-3 flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} star rating`}
                    >
                      <LuStar
                        size={29}
                        fill={star <= rating ? "currentColor" : "none"}
                        className={
                          star <= rating
                            ? "text-amber-500"
                            : "text-gray-300"
                        }
                      />
                    </button>
                  ))}
                </div>

                <label className="text-sm font-semibold text-gray-700">
                  Your Review
                </label>

                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="Share your experience with this product..."
                  className="mt-2 w-full rounded-xl border border-pink-200 bg-white p-4 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {comment.length}/1000
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-pink-500 px-6 py-3 text-sm font-semibold text-white hover:bg-pink-600 disabled:opacity-60"
                  >
                    {submitting
                      ? "Saving..."
                      : editingReview
                      ? "Update Review"
                      : "Submit Review"}
                  </button>

                  {editingReview && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReview(false);
                        setRating(0);
                        setComment("");
                      }}
                      className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* PUBLIC REVIEWS */}
          <div className="mt-8 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-6 text-center">
                <LuStar size={30} className="mx-auto text-pink-300" />
                <p className="mt-3 text-sm text-gray-500">
                  No reviews yet. Be the first to review this product!
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-xl border border-gray-100 p-5 transition hover:border-pink-100"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {review.user?.name || "Customer"}
                      </p>

                      <div className="mt-2 flex gap-1 text-amber-500">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <LuStar
                            key={star}
                            size={16}
                            fill={
                              star <= review.rating
                                ? "currentColor"
                                : "none"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <span className="text-xs text-gray-400">
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString("en-IN")
                        : ""}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-gray-600">
                    {review.comment}
                  </p>

                  {review.adminReply && (
                    <div className="mt-5 rounded-xl border-l-4 border-pink-400 bg-pink-50 p-4">
                      <p className="text-sm font-semibold text-pink-700">
                        Response from Glow Cart
                      </p>

                      <p className="mt-2 text-sm leading-6 text-gray-600">
                        {review.adminReply}
                      </p>
                    </div>
                  )}

                  <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    <LuCheck size={13} />
                    Verified Purchase
                  </span>
                </article>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ================================= */}
      {/* MOBILE STICKY CART BAR */}
      {/* ================================= */}

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-pink-100 bg-white/95 p-3 shadow-[0_-5px_20px_rgba(0,0,0,0.06)] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] text-gray-500">
              {product.brand || "Glow Cart"}
            </p>

            <p className="text-lg font-bold text-gray-900">
              ₹{formatPrice(discountPrice)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Wishlist"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-pink-200 text-pink-600"
          >
            <LuHeart
              size={20}
              fill={isWishlisted ? "currentColor" : "none"}
            />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-pink-500 px-4 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:bg-gray-300"
          >
            <LuShoppingCart size={18} />
            {stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>

      {/* ================================= */}
      {/* FULL SCREEN IMAGE PREVIEW */}
      {/* ================================= */}

      {showImagePreview && activeImage && (
        <div
          onClick={() => setShowImagePreview(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
        >
          <button
            type="button"
            onClick={() => setShowImagePreview(false)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl text-gray-900 shadow"
          >
            ×
          </button>

          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                changeImage(-1);
              }}
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-900"
            >
              <LuChevronLeft size={24} />
            </button>
          )}

          <img
            src={activeImage}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] max-w-full object-contain"
          />

          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                changeImage(1);
              }}
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-900"
            >
              <LuChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default ProductDetails;
