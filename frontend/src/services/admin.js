const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
const ADMIN_API_URL = `${API_BASE_URL.replace(/\/$/, "")}/admin`;

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${ADMIN_API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Admin request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function loginAdmin(credentials) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function getAdminOrders(token) {
  const data = await request("/orders", { token });
  if (!Array.isArray(data.orders)) throw new Error("Invalid admin orders response.");
  return data.orders;
}

export async function getRiderReviews(token) {
  const data = await request("/rider-reviews", { token });
  if (!Array.isArray(data.reviews)) throw new Error("Invalid rider reviews response.");
  return data.reviews;
}

export async function updateAdminOrder(token, id, updates) {
  const data = await request(`/orders/${encodeURIComponent(id)}/status`, {
    token,
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  if (!data.order) throw new Error("The server did not return the updated order.");
  return data.order;
}
