import type {
  AuthResponse,
  Brand,
  Category,
  Order,
  Product,
  ProductListResponse,
  User,
  Cart,
  CartItem,
  AdminStats,
} from "./types";

const BASE = "/api";
const TOKEN_KEY = "aura_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = "Something went wrong";
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- Auth ----------
export const api = {
  register: (body: { name: string; email: string; password: string; phone?: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => request<User>("/auth/me"),

  // ---------- Products ----------
  products: (params: Record<string, string | number | boolean | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== null) qs.append(k, String(v));
    });
    return request<ProductListResponse>(`/products?${qs.toString()}`);
  },

  product: (slug: string) => request<Product>(`/products/${slug}`),

  categories: () => request<Category[]>("/categories"),
  brands: () => request<Brand[]>("/brands"),

  // ---------- Cart ----------
  getCart: () => request<Cart>("/cart"),
  addToCart: (body: { product_id: number; quantity: number; size?: string; color?: string }) =>
    request<Cart>("/cart", { method: "POST", body: JSON.stringify(body) }),
  updateCartItem: (id: number, body: { product_id: number; quantity: number; size?: string; color?: string }) =>
    request<Cart>(`/cart/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  removeCartItem: (id: number) =>
    request<Cart>(`/cart/${id}`, { method: "DELETE" }),
  clearCart: () => request<Cart>("/cart", { method: "DELETE" }),

  // ---------- Orders ----------
  placeOrder: (body: {
    full_name: string;
    phone: string;
    address_line: string;
    city: string;
    state: string;
    pincode: string;
    payment_method?: string;
  }) => request<Order>("/orders", { method: "POST", body: JSON.stringify(body) }),

  myOrders: () => request<Order[]>("/orders"),
  order: (id: number) => request<Order>(`/orders/${id}`),

  // ---------- Admin ----------
  adminStats: () => request<AdminStats>("/admin/stats"),

  // products CRUD
  adminCreateProduct: (body: Record<string, unknown>) =>
    request<Product>("/admin/products", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateProduct: (id: number, body: Record<string, unknown>) =>
    request<Product>(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteProduct: (id: number) =>
    request<{ message: string }>(`/admin/products/${id}`, { method: "DELETE" }),
  adminUpdateProductImages: (id: number, urls: string[]) =>
    request<{ message: string }>(`/admin/products/${id}/images`, {
      method: "PUT",
      body: JSON.stringify(urls),
    }),

  // categories
  adminCreateCategory: (body: { name: string; image?: string; description?: string }) =>
    request<Category>("/admin/categories", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateCategory: (id: number, body: { name: string; image?: string; description?: string }) =>
    request<Category>(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteCategory: (id: number) =>
    request<{ message: string }>(`/admin/categories/${id}`, { method: "DELETE" }),

  // brands
  adminCreateBrand: (body: { name: string; logo?: string; description?: string }) =>
    request<Brand>("/admin/brands", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateBrand: (id: number, body: { name: string; logo?: string; description?: string }) =>
    request<Brand>(`/admin/brands/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteBrand: (id: number) =>
    request<{ message: string }>(`/admin/brands/${id}`, { method: "DELETE" }),

  // orders
  adminAllOrders: () => request<Order[]>("/admin/orders"),
  adminUpdateOrderStatus: (id: number, status: string) =>
    request<Order>(`/admin/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  // users
  adminAllUsers: () => request<User[]>("/admin/users"),

  // upload
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch("/api/upload/image", {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then((r) => {
      if (!r.ok) throw new Error("Upload failed");
      return r.json() as Promise<{ url: string; filename: string }>;
    });
  },
};

export type CartPayload = CartItem;
