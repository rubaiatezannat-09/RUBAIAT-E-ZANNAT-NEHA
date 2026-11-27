import type {
  ApiErrorPayload,
  ApiSuccess,
  CartSummary,
  Category,
  CheckoutInput,
  ContactInput,
  Order,
  Product,
  ProductQueryParams,
  Profile,
  WishlistItem,
} from '../shared/types';
import { demoStore } from './demoStore';
import { getSupabaseBrowserClient, isSupabaseConfigured } from './supabaseClient';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const authHeaders = await getAuthHeaders();
  if (requireAuth && !authHeaders.Authorization) {
    throw new Error('Please sign in or continue as a guest first.');
  }

  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(options.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiErrorPayload
    | null;

  if (!response.ok) {
    const message =
      payload && 'error' in payload
        ? payload.error.message
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }

  if (!payload || !('data' in payload)) {
    throw new Error('Unexpected response format from server.');
  }

  return payload.data;
}

export const apiClient = {
  async getCategories(): Promise<Category[]> {
    if (!isSupabaseConfigured) {
      return demoStore.getCategories();
    }
    return apiRequest<Category[]>('/api/categories');
  },

  async getProducts(params: ProductQueryParams = {}): Promise<Product[]> {
    if (!isSupabaseConfigured) {
      return demoStore.getProducts(params);
    }
    const sp = new URLSearchParams();
    if (params.search) sp.set('search', params.search);
    if (params.category && params.category !== 'all') sp.set('category', params.category);
    if (params.colour && params.colour !== 'All') sp.set('colour', params.colour);
    if (params.size && params.size !== 'All') sp.set('size', params.size);
    if (params.fit && params.fit !== 'All') sp.set('fit', params.fit);
    if (params.feature && params.feature !== 'All') sp.set('feature', params.feature);
    if (params.minPrice !== undefined) sp.set('minPrice', String(params.minPrice));
    if (params.maxPrice !== undefined) sp.set('maxPrice', String(params.maxPrice));
    if (params.sort) sp.set('sort', params.sort);

    const qs = sp.toString();
    return apiRequest<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    if (!isSupabaseConfigured) {
      return demoStore.getProductBySlug(slug);
    }
    try {
      return await apiRequest<Product>(`/api/products/${encodeURIComponent(slug)}`);
    } catch {
      return null;
    }
  },

  async getProfile(): Promise<Profile> {
    if (!isSupabaseConfigured) {
      return demoStore.getProfile();
    }
    return apiRequest<Profile>('/api/profile', { method: 'GET' }, true);
  },

  async updateProfile(patch: Partial<Profile>): Promise<Profile> {
    if (!isSupabaseConfigured) {
      return demoStore.updateProfile(patch);
    }
    return apiRequest<Profile>(
      '/api/profile',
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      true
    );
  },

  async getCart(): Promise<CartSummary> {
    if (!isSupabaseConfigured) {
      return demoStore.getCart();
    }
    return apiRequest<CartSummary>('/api/cart', { method: 'GET' }, true);
  },

  async addCartItem(variantId: string, quantity: number): Promise<CartSummary> {
    if (!isSupabaseConfigured) {
      return demoStore.addToCart(variantId, quantity);
    }
    return apiRequest<CartSummary>(
      '/api/cart/items',
      {
        method: 'POST',
        body: JSON.stringify({ variantId, quantity }),
      },
      true
    );
  },

  async updateCartItem(itemId: string, quantity: number): Promise<CartSummary> {
    if (!isSupabaseConfigured) {
      return demoStore.updateCartItem(itemId, quantity);
    }
    return apiRequest<CartSummary>(
      `/api/cart/items/${encodeURIComponent(itemId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      },
      true
    );
  },

  async removeCartItem(itemId: string): Promise<CartSummary> {
    if (!isSupabaseConfigured) {
      return demoStore.removeCartItem(itemId);
    }
    return apiRequest<CartSummary>(
      `/api/cart/items/${encodeURIComponent(itemId)}`,
      {
        method: 'DELETE',
      },
      true
    );
  },

  async getWishlist(): Promise<WishlistItem[]> {
    if (!isSupabaseConfigured) {
      return demoStore.getWishlist();
    }
    return apiRequest<WishlistItem[]>('/api/wishlist', { method: 'GET' }, true);
  },

  async addToWishlist(productId: string): Promise<WishlistItem[]> {
    if (!isSupabaseConfigured) {
      return demoStore.addToWishlist(productId);
    }
    return apiRequest<WishlistItem[]>(
      '/api/wishlist',
      {
        method: 'POST',
        body: JSON.stringify({ productId }),
      },
      true
    );
  },

  async removeFromWishlist(productId: string): Promise<void> {
    if (!isSupabaseConfigured) {
      demoStore.removeFromWishlist(productId);
      return;
    }
    await apiRequest<{ removedProductId: string }>(
      `/api/wishlist/${encodeURIComponent(productId)}`,
      {
        method: 'DELETE',
      },
      true
    );
  },

  async placeOrder(input: CheckoutInput): Promise<Order> {
    if (!isSupabaseConfigured) {
      return demoStore.placeDemoOrder(input);
    }
    return apiRequest<Order>(
      '/api/checkout',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      true
    );
  },

  async getOrders(): Promise<Order[]> {
    if (!isSupabaseConfigured) {
      return demoStore.getOrders();
    }
    return apiRequest<Order[]>('/api/orders', { method: 'GET' }, true);
  },

  async getOrderById(id: string): Promise<Order | null> {
    if (!isSupabaseConfigured) {
      return demoStore.getOrderById(id);
    }
    try {
      return await apiRequest<Order>(
        `/api/orders/${encodeURIComponent(id)}`,
        { method: 'GET' },
        true
      );
    } catch {
      return null;
    }
  },

  async submitContact(input: ContactInput): Promise<{ message: string }> {
    if (!isSupabaseConfigured) {
      return demoStore.submitContact(input);
    }
    return apiRequest<{ id: string; createdAt: string; message: string }>(
      '/api/contact',
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
  },

  async subscribeNewsletter(email: string): Promise<{ message: string }> {
    if (!isSupabaseConfigured) {
      return demoStore.subscribeNewsletter(email);
    }
    return apiRequest<{ id: string; email: string; message: string }>(
      '/api/newsletter',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    );
  },
};
