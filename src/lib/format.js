export const CURRENCY = "Rs";

export const money = (n) => `${CURRENCY} ${Number(n || 0).toLocaleString("en-US")}`;

export const finalPrice = (p) => {
  const d = Number(p.discount) || 0;
  return d > 0 ? Math.round(p.price * (1 - d / 100)) : p.price;
};

export const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const units = [
    ["y", 31536000],
    ["mo", 2592000],
    ["d", 86400],
    ["h", 3600],
    ["m", 60],
  ];
  for (const [u, sec] of units) {
    if (s >= sec) return `${Math.floor(s / sec)}${u} ago`;
  }
  return "just now";
};

export const joined = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export const isAdmin = (user) => String(user?.role || "").trim().toLowerCase() === "admin";

export const initial = (name = "") => name.trim().charAt(0).toUpperCase() || "?";
