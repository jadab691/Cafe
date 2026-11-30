const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
const RIDERS_API_URL = `${API_BASE_URL.replace(/\/$/, "")}/riders`;

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${RIDERS_API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Rider request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function loginRider(credentials) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function registerRider(details) {
  return request("/register", {
    method: "POST",
    body: JSON.stringify(details),
  });
}

export async function getRider(token) {
  return request("/me", { token });
}

export async function updateRider(token, updates) {
  return request("/me", {
    token,
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function updateAvailability(token, isAvailable) {
  return request("/me/availability", {
    token,
    method: "PATCH",
    body: JSON.stringify({ isAvailable }),
  });
}

export async function getAvailableOrders(token) {
  const data = await request("/orders/available", { token });
  if (!Array.isArray(data.orders)) throw new Error("Invalid available deliveries response.");
  return data.orders;
}

export async function getActiveOrder(token) {
  const data = await request("/orders/active", { token });
  return data.order;
}

export async function acceptOrder(token, orderId) {
  const data = await request(`/orders/${encodeURIComponent(orderId)}/accept`, {
    token,
    method: "POST",
  });
  return data.order;
}

export async function updateOrderStatus(token, orderId, status) {
  const data = await request(`/orders/${encodeURIComponent(orderId)}/status`, {
    token,
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return data.order;
}

export async function completeOrder(token, orderId) {
  const data = await request(`/orders/${encodeURIComponent(orderId)}/complete`, {
    token,
    method: "POST",
  });
  return data.order;
}

export async function getEarnings(token, period = "today") {
  return request(`/earnings?period=${encodeURIComponent(period)}`, { token });
}
