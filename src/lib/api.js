import axios from "axios";

export const TOKEN_KEY = "stall_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// token expire / invalid ho to auth context ko bata do
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    const isAuthCall = url === "/auth" || url.startsWith("/auth/");
    if (err.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(err);
  },
);

export const errMsg = (err) =>
  (err?.response?.status === 404 && !err.response.data?.message
    ? `404 Not Found: ${err.config?.method?.toUpperCase()} ${err.config?.baseURL}${err.config?.url} (VITE_API_URL check karein)`
    : null) ||
  err?.response?.data?.message ||
  (err?.code === "ERR_NETWORK" ? "Server se connect nahi ho paya" : err?.message) ||
  "Something went wrong";

// backend ka response { status, message, data, token }
export const unwrap = (res) => res.data.data;

export default api;
