
const API_URL = `${import.meta.env.VITE_API_URL}/api/coupons`;

const getToken = () => localStorage.getItem("token");

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

export const getCoupons = () => request(API_URL);

export const createCoupon = (coupon) =>
  request(API_URL, {
    method: "POST",
    body: JSON.stringify(coupon),
  });

export const updateCoupon = (id, coupon) =>
  request(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(coupon),
  });

export const deleteCoupon = (id) =>
  request(`${API_URL}/${id}`, {
    method: "DELETE",
  });
