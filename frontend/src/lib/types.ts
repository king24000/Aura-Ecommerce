export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string | null;
  description?: string | null;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string | null;
  description?: string | null;
}

export interface ProductImage {
  id: number;
  url: string;
  position: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  price: number;
  sale_price?: number | null;
  effective_price: number;
  category_id: number;
  brand_id: number;
  sizes: string[];
  colors: string[];
  stock: number;
  is_featured: boolean;
  rating: number;
  review_count: number;
  created_at: string;
  images: ProductImage[];
  category?: Category | null;
  brand?: Brand | null;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  size?: string | null;
  color?: string | null;
  product?: Product | null;
}

export interface Cart {
  id: number;
  items: CartItem[];
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image?: string | null;
  quantity: number;
  price: number;
  size?: string | null;
  color?: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  total: number;
  status: string;
  payment_method: string;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  created_at: string;
  items: OrderItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  phone?: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AdminStats {
  total_orders: number;
  total_revenue: number;
  total_products: number;
  total_users: number;
  total_categories: number;
  total_brands: number;
  recent_orders: {
    id: number;
    order_number: string;
    total: number;
    status: string;
    customer: string;
    created_at: string;
  }[];
  low_stock: { id: number; name: string; stock: number }[];
}
