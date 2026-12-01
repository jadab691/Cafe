const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
const ORDERS_API_URL = `${API_BASE_URL.replace(/\/$/, "")}/orders`;

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${ORDERS_API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Order request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function createOrder(token, order) {
  const data = await request("", {
    token,
    method: "POST",
    body: JSON.stringify(order),
  });
  if (!data.order?._id) throw new Error("The server did not return the placed order.");
  return data.order;
}

export async function getMyOrders(token) {
  const data = await request("/mine", { token });
  if (!Array.isArray(data.orders)) throw new Error("Invalid order history response.");
  return data.orders;
}

export async function reviewRider(token, orderId, review) {
  const data = await request(`/${encodeURIComponent(orderId)}/rider-review`, {
    token,
    method: "POST",
    body: JSON.stringify(review),
  });
  if (!data.order) throw new Error("The server did not return the rider review.");
  return data.order;
}
