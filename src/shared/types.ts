export type ProductFit = 'Snug' | 'Regular' | 'Relaxed';

export type OrderStatus =
  | 'confirmed_demo'
  | 'preparing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  colour: string;
  colourHex: string;
  size: string;
  fit: ProductFit;
  priceBdt: number;
  stock: number;
  isDefault: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText: string;
  colourTag: string | null;
  sortOrder: number;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  subtitle: string;
  description: string;
  features: string[];
  whatsIncluded: string[];
  materialsNote: string;
  careNote: string;
  isFeatured: boolean;
  priceIsPlaceholder: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface Profile {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  isGuest: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  colour: string;
  colourHex: string;
  size: string;
  fit: ProductFit;
  unitPriceBdt: number;
  quantity: number;
  lineTotalBdt: number;
  stockAvailable: number;
  imageUrl: string;
  imageAlt: string;
}

export interface CartSummary {
  id: string;
  items: CartItem[];
  itemCount: number;
  subtotalBdt: number;
  deliveryChargeBdt: number;
  freeDeliveryThresholdBdt: number;
  totalBdt: number;
}

export interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: Product;
}

export interface OrderItemSnapshot {
  id: string;
  orderId: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  variantSummary: string;
  unitPriceBdt: number;
  quantity: number;
  lineTotalBdt: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentMethod: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
  subtotalBdt: number;
  deliveryChargeBdt: number;
  totalBdt: number;
  createdAt: string;
  items: OrderItemSnapshot[];
}

export interface CheckoutInput {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
}

export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface NewsletterInput {
  email: string;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  colour?: string;
  size?: string;
  fit?: string;
  feature?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'name_asc';
}

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

export interface AuthUserState {
  id: string;
  email: string | null;
  isAnonymous: boolean;
  provider: string;
}
