export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface Customer {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  product?: Product;
}

export interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  created_at: string;
  customer?: Customer;
  items: OrderItem[];
}

export interface DashboardStats {
  total_products: number;
  total_customers: number;
  total_orders: number;
  low_stock_count: number;
  low_stock_products: Product[];
}
