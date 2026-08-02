const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getToken() {
  return localStorage.getItem("km_token");
}

export function setSession(token, username) {
  localStorage.setItem("km_token", token);
  localStorage.setItem("km_username", username);
}

export function clearSession() {
  localStorage.removeItem("km_token");
  localStorage.removeItem("km_username");
}

export function getUsername() {
  return localStorage.getItem("km_username");
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  register: (payload) => request("/api/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/login", { method: "POST", body: payload }),
  forgotVerify: (payload) => request("/api/forgot-password/verify", { method: "POST", body: payload }),
  forgotReset: (payload) => request("/api/forgot-password/reset", { method: "POST", body: payload }),
  crops: () => request("/api/crops"),
  soilTypes: () => request("/api/soil-types"),
  recommend: (payload) => request("/api/recommend", { method: "POST", body: payload, auth: true }),
  history: () => request("/api/history", { auth: true }),
  feedback: (payload) => request("/api/feedback", { method: "POST", body: payload, auth: true }),
};
