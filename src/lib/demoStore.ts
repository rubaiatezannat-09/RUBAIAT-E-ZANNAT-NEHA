import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '../content/demoCatalog';
import { BRAND_CONTENT } from '../content/siteContent';
import type {
  AuthUserState,
  CartItem,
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

/**
 * Browser-storage fallback used ONLY in "Demo preview" mode when Supabase
 * credentials are not configured yet.
 */
const STORAGE_KEYS = {
  user: 'cc_demo_user',
  cart: 'cc_demo_cart_items',
  wishlist: 'cc_demo_wishlist',
  orders: 'cc_demo_orders',
  profile: 'cc_demo_profile',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues in demo preview
  }
}

function computeDemoCartSummary(rawEntries: { variantId: string; quantity: number }[]): CartSummary {
  const items: CartItem[] = [];
  for (const entry of rawEntries) {
    for (const product of DEMO_PRODUCTS) {
      const variant = product.variants.find((v) => v.id === entry.variantId);
      if (variant) {
        const matchedImg =
          product.images.find((img) => img.colourTag === variant.colour) ?? product.images[0];
        items.push({
          id: `demo-ci-${variant.id}`,
          cartId: 'demo-cart',
          productId: product.id,
          variantId: variant.id,
          productSlug: product.slug,
          productName: product.name,
          colour: variant.colour,
          colourHex: variant.colourHex,
          size: variant.size,
          fit: variant.fit,
          unitPriceBdt: variant.priceBdt,
          quantity: entry.quantity,
          lineTotalBdt: variant.priceBdt * entry.quantity,
          stockAvailable: variant.stock,
          imageUrl: matchedImg?.url ?? '',
          imageAlt: matchedImg?.altText ?? product.name,
        });
      }
    }
  }

  const subtotalBdt = items.reduce((s, i) => s + i.lineTotalBdt, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const deliveryChargeBdt =
    subtotalBdt <= 0
      ? 0
      : subtotalBdt >= BRAND_CONTENT.freeDeliveryThresholdBdt
        ? 0
        : BRAND_CONTENT.deliveryChargeBdt;

  return {
    id: 'demo-cart',
    items,
    itemCount,
    subtotalBdt,
    deliveryChargeBdt,
    freeDeliveryThresholdBdt: BRAND_CONTENT.freeDeliveryThresholdBdt,
    totalBdt: subtotalBdt + deliveryChargeBdt,
  };
}

export const demoStore = {
  getCategories(): Category[] {
    return DEMO_CATEGORIES;
  },

  getProducts(params: ProductQueryParams = {}): Product[] {
    let list = [...DEMO_PRODUCTS];

    if (params.category && params.category !== 'all') {
      list = list.filter((p) => p.categorySlug === params.category);
    }

    if (params.search) {
      const term = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.subtitle.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.categoryName.toLowerCase().includes(term)
      );
    }

    if (params.feature && params.feature !== 'All') {
      list = list.filter((p) =>
        p.features.some((f) => f.toLowerCase() === params.feature!.toLowerCase())
      );
    }

    if (
      (params.colour && params.colour !== 'All') ||
      (params.size && params.size !== 'All') ||
      (params.fit && params.fit !== 'All') ||
      params.minPrice !== undefined ||
      params.maxPrice !== undefined
    ) {
      list = list.filter((p) =>
        p.variants.some((v) => {
          if (params.colour && params.colour !== 'All' && v.colour !== params.colour) return false;
          if (params.size && params.size !== 'All' && v.size !== params.size) return false;
          if (params.fit && params.fit !== 'All' && v.fit !== params.fit) return false;
          if (params.minPrice !== undefined && v.priceBdt < params.minPrice) return false;
          if (params.maxPrice !== undefined && v.priceBdt > params.maxPrice) return false;
          return true;
        })
      );
    }

    const minP = (p: Product) => Math.min(...p.variants.map((v) => v.priceBdt));
    switch (params.sort) {
      case 'price_asc':
        list.sort((a, b) => minP(a) - minP(b));
        break;
      case 'price_desc':
        list.sort((a, b) => minP(b) - minP(a));
        break;
      case 'name_asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }

    return list;
  },

  getProductBySlug(slug: string): Product | null {
    return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
  },

  getUser(): AuthUserState | null {
    return readStorage<AuthUserState | null>(STORAGE_KEYS.user, null);
  },

  signInGuest(): AuthUserState {
    const existing = this.getUser();
    if (existing) return existing;
    const guest: AuthUserState = {
      id: `demo-guest-${crypto.randomUUID().slice(0, 8)}`,
      email: null,
      isAnonymous: true,
      provider: 'demo-guest',
    };
    writeStorage(STORAGE_KEYS.user, guest);
    return guest;
  },

  signInEmail(email: string): AuthUserState {
    const user: AuthUserState = {
      id: `demo-user-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      email: email.toLowerCase(),
      isAnonymous: false,
      provider: 'demo-email',
    };
    writeStorage(STORAGE_KEYS.user, user);
    return user;
  },

  upgradeGuest(email: string): AuthUserState {
    const current = this.getUser();
    const upgraded: AuthUserState = {
      id: current?.id ?? `demo-user-${Date.now()}`,
      email: email.toLowerCase(),
      isAnonymous: false,
      provider: 'demo-email',
    };
    writeStorage(STORAGE_KEYS.user, upgraded);
    return upgraded;
  },

  signOut(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // ignore
    }
  },

  getProfile(): Profile {
    const user = this.getUser();
    const saved = readStorage<Partial<Profile>>(STORAGE_KEYS.profile, {});
    const now = new Date().toISOString();
    return {
      id: user?.id ?? 'demo-guest',
      fullName: saved.fullName ?? '',
      phone: saved.phone ?? '',
      city: saved.city ?? '',
      address: saved.address ?? '',
      isGuest: Boolean(user?.isAnonymous ?? true),
      createdAt: saved.createdAt ?? now,
      updatedAt: now,
    };
  },

  updateProfile(patch: Partial<Profile>): Profile {
    const current = this.getProfile();
    const next: Profile = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.profile, next);
    return next;
  },

  getCart(): CartSummary {
    const raw = readStorage<{ variantId: string; quantity: number }[]>(STORAGE_KEYS.cart, []);
    return computeDemoCartSummary(raw);
  },

  addToCart(variantId: string, quantity: number): CartSummary {
    const raw = readStorage<{ variantId: string; quantity: number }[]>(STORAGE_KEYS.cart, []);
    const existing = raw.find((r) => r.variantId === variantId);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      raw.push({ variantId, quantity: Math.min(20, Math.max(1, quantity)) });
    }
    writeStorage(STORAGE_KEYS.cart, raw);
    return computeDemoCartSummary(raw);
  },

  updateCartItem(itemId: string, quantity: number): CartSummary {
    const variantId = itemId.replace('demo-ci-', '');
    const raw = readStorage<{ variantId: string; quantity: number }[]>(STORAGE_KEYS.cart, []);
    const next = raw.map((r) =>
      r.variantId === variantId ? { ...r, quantity: Math.min(20, Math.max(1, quantity)) } : r
    );
    writeStorage(STORAGE_KEYS.cart, next);
    return computeDemoCartSummary(next);
  },

  removeCartItem(itemId: string): CartSummary {
    const variantId = itemId.replace('demo-ci-', '');
    const raw = readStorage<{ variantId: string; quantity: number }[]>(STORAGE_KEYS.cart, []);
    const next = raw.filter((r) => r.variantId !== variantId);
    writeStorage(STORAGE_KEYS.cart, next);
    return computeDemoCartSummary(next);
  },

  getWishlist(): WishlistItem[] {
    const productIds = readStorage<string[]>(STORAGE_KEYS.wishlist, []);
    return productIds
      .map((pid) => {
        const product = DEMO_PRODUCTS.find((p) => p.id === pid);
        if (!product) return null;
        return {
          id: `demo-wish-${pid}`,
          productId: pid,
          createdAt: new Date().toISOString(),
          product,
        };
      })
      .filter((x): x is WishlistItem => x !== null);
  },

  addToWishlist(productId: string): WishlistItem[] {
    const current = readStorage<string[]>(STORAGE_KEYS.wishlist, []);
    if (!current.includes(productId)) {
      current.unshift(productId);
      writeStorage(STORAGE_KEYS.wishlist, current);
    }
    return this.getWishlist();
  },

  removeFromWishlist(productId: string): WishlistItem[] {
    const current = readStorage<string[]>(STORAGE_KEYS.wishlist, []);
    const next = current.filter((id) => id !== productId);
    writeStorage(STORAGE_KEYS.wishlist, next);
    return this.getWishlist();
  },

  placeDemoOrder(input: CheckoutInput): Order {
    const user = this.getUser() ?? this.signInGuest();
    const cart = this.getCart();
    if (cart.items.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const orderId = crypto.randomUUID();
    const orderNumber = `CC-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    const order: Order = {
      id: orderId,
      orderNumber,
      userId: user.id,
      status: 'confirmed_demo',
      paymentMethod: 'Cash on delivery (demo)',
      fullName: input.fullName,
      phone: input.phone,
      address: input.address,
      city: input.city,
      notes: input.notes ?? '',
      subtotalBdt: cart.subtotalBdt,
      deliveryChargeBdt: cart.deliveryChargeBdt,
      totalBdt: cart.totalBdt,
      createdAt: now,
      items: cart.items.map((item) => ({
        id: crypto.randomUUID(),
        orderId,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.productName,
        variantSummary: `${item.colour} · ${item.size} · ${item.fit}`,
        unitPriceBdt: item.unitPriceBdt,
        quantity: item.quantity,
        lineTotalBdt: item.lineTotalBdt,
        imageUrl: item.imageUrl,
      })),
    };

    const existingOrders = readStorage<Order[]>(STORAGE_KEYS.orders, []);
    existingOrders.unshift(order);
    writeStorage(STORAGE_KEYS.orders, existingOrders);
    writeStorage(STORAGE_KEYS.cart, []);
    this.updateProfile({
      fullName: input.fullName,
      phone: input.phone,
      city: input.city,
      address: input.address,
    });

    return order;
  },

  getOrders(): Order[] {
    return readStorage<Order[]>(STORAGE_KEYS.orders, []);
  },

  getOrderById(id: string): Order | null {
    return this.getOrders().find((o) => o.id === id) ?? null;
  },

  submitContact(input: ContactInput): { id: string; createdAt: string; message: string } {
    void input;
    return {
      id: `demo-msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      message: 'Message recorded in Demo Preview (connect Supabase to store inquiries in the database).',
    };
  },

  subscribeNewsletter(email: string): { id: string; email: string; message: string } {
    return {
      id: `demo-sub-${Date.now()}`,
      email,
      message: 'Subscribed in Demo Preview (connect Supabase to save subscribers).',
    };
  },
};
