
const API_URL = `${import.meta.env.VITE_API_URL}/api/wishlist`;
const STORAGE_KEY = "glowWishlist";

const getProductId = (product) =>
  typeof product === "string"
    ? product
    : product?._id || product?.id;

export const getWishlist = () => {
  try {
    const wishlist = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(wishlist) ? wishlist : [];
  } catch {
    return [];
  }
};

const notifyWishlistUpdate = () => {
  window.dispatchEvent(new Event("wishlistUpdated"));
};

const saveWishlist = (products) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  notifyWishlistUpdate();
};

export const getGuestWishlist = getWishlist;
export const saveGuestWishlist = saveWishlist;

const requestWishlist = async (path = "", options = {}) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login to sync your wishlist");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Wishlist request failed");
  }

  return data;
};

export const fetchWishlistAPI = async () => {
  const data = await requestWishlist();
  return data.wishlist || [];
};

export const addToWishlist = (product) => {
  const wishlist = getWishlist();
  const productId = getProductId(product);

  if (!productId) return wishlist;

  const exists = wishlist.some(
    (item) => getProductId(item) === productId
  );

  if (!exists) {
    const normalizedProduct =
      typeof product === "string"
        ? { id: product }
        : { ...product, id: productId };

    const updatedWishlist = [...wishlist, normalizedProduct];
    saveWishlist(updatedWishlist);
    return updatedWishlist;
  }

  return wishlist;
};

export const removeFromWishlist = (productId) => {
  const updatedWishlist = getWishlist().filter(
    (product) => getProductId(product) !== productId
  );

  saveWishlist(updatedWishlist);
  return updatedWishlist;
};

export const addToWishlistAPI = async (productId) => {
  const data = await requestWishlist("", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });

  return data.wishlist || [];
};

export const removeFromWishlistAPI = async (productId) => {
  const data = await requestWishlist(`/${productId}`, {
    method: "DELETE",
  });

  return data.wishlist || [];
};

export const clearWishlistAPI = async () => {
  const data = await requestWishlist("", {
    method: "DELETE",
  });

  return data.wishlist || [];
};

export const syncGuestWishlistAPI = async () => {
  const guestProducts = getWishlist();

  const productIds = [
    ...new Set(guestProducts.map(getProductId).filter(Boolean)),
  ];

  if (productIds.length === 0) {
    return await fetchWishlistAPI();
  }

  const data = await requestWishlist("/sync", {
    method: "POST",
    body: JSON.stringify({ productIds }),
  });

  saveWishlist([]);
  return data.wishlist || [];
};
