
const CART_KEY = "glowCart";

export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
};

export const addToCart = (product) => {
  const cart = getCart();

  const existingProduct = cart.find(
    (item) => item.id === product.id
  );

  const originalPrice = Number(product.price || 0);
  const discountPercentage = Number(product.discountPercentage || 0);

  const discountPrice =
    discountPercentage > 0
      ? Number(
          (originalPrice - (originalPrice * discountPercentage) / 100).toFixed(2)
        )
      : originalPrice;

  const productToSave = {
    ...product,
    price: originalPrice,
    discountPercentage,
    discountPrice,
    sellingPrice: discountPrice,
  };

  let updatedCart;

  if (existingProduct) {
    updatedCart = cart.map((item) =>
      item.id === product.id
        ? {
            ...item,
            ...productToSave,
            quantity: (item.quantity || 1) + 1,
          }
        : item
    );
  } else {
    updatedCart = [
      ...cart,
      { ...productToSave, quantity: 1 },
    ];
  }

  localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  window.dispatchEvent(new Event("cartUpdated"));

  return updatedCart;
};

export const removeFromCart = (productId) => {
  const updatedCart = getCart().filter(
    (item) =>
      String(item.id || item._id || item.productId) !== String(productId)
  );

  localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  window.dispatchEvent(new Event("cartUpdated"));

  return updatedCart;
};
export const updateCartQuantity = (productId, quantity) => {
  const updatedCart = getCart()
    .map((item) =>
      String(item.id || item._id || item.productId) ===
      String(productId)
        ? { ...item, quantity: Number(quantity) }
        : item
    )
    .filter((item) => item.quantity > 0);

  localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  window.dispatchEvent(new Event("cartUpdated"));

  return updatedCart;
};


