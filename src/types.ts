export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  is_admin: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: 'iPhone' | 'Android' | 'Accessories' | string;
  brand: string;
  price: number;
  stock: number;
  image_url: string;
  is_featured: boolean;
  created_at?: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at?: string;
  product?: Product;
}

export interface Order {
  id: string;
  user_id: string | null;
  total_amount: number;
  status: 'pending' | 'whatsapp_pending' | 'paid' | 'shipped' | 'delivered';
  shipping_address: string;
  phone: string;
  payment_method: 'paystack' | 'whatsapp';
  created_at: string;
  order_items?: OrderItem[];
  profiles?: { full_name: string };
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles?: {
    full_name: string;
  };
}
