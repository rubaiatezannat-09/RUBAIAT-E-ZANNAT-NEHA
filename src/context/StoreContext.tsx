import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../lib/apiClient';
import { demoStore } from '../lib/demoStore';
import {
  getSupabaseBrowserClient,
  isGoogleLoginEnabled,
  isSupabaseConfigured,
} from '../lib/supabaseClient';
import { BRAND_CONTENT } from '../content/siteContent';
import type { AuthUserState, CartSummary, WishlistItem } from '../shared/types';
import { useToast } from './ToastContext';

const EMPTY_CART: CartSummary = {
  id: '',
  items: [],
  itemCount: 0,
  subtotalBdt: 0,
  deliveryChargeBdt: 0,
  freeDeliveryThresholdBdt: BRAND_CONTENT.freeDeliveryThresholdBdt,
  totalBdt: 0,
};

interface StoreContextValue {
  user: AuthUserState | null;
  authLoading: boolean;
  cart: CartSummary;
  cartLoading: boolean;
  wishlist: WishlistItem[];
  wishlistLoading: boolean;
  isDemoPreview: boolean;
  googleLoginEnabled: boolean;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (variantId: string, quantity: number) => Promise<boolean>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  signInAsGuest: () => Promise<AuthUserState | null>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  upgradeGuestWithEmail: (email: string, password: string) => Promise<void>;
  upgradeGuestWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [user, setUser] = useState<AuthUserState | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState<boolean>(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false);

  const loadUserScopedData = useCallback(async (activeUser: AuthUserState | null) => {
    if (!activeUser) {
      if (!isSupabaseConfigured) {
        setCart(demoStore.getCart());
        setWishlist(demoStore.getWishlist());
      } else {
        setCart(EMPTY_CART);
        setWishlist([]);
      }
      return;
    }

    setCartLoading(true);
    setWishlistLoading(true);
    try {
      const [nextCart, nextWishlist] = await Promise.all([
        apiClient.getCart(),
        apiClient.getWishlist(),
      ]);
      setCart(nextCart);
      setWishlist(nextWishlist);
    } catch {
      // Keep quiet on initial load if session expired
    } finally {
      setCartLoading(false);
      setWishlistLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const demoUser = demoStore.getUser();
      setUser(demoUser);
      setCart(demoStore.getCart());
      setWishlist(demoStore.getWishlist());
      setAuthLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sbUser = data.session?.user;
      const mapped: AuthUserState | null = sbUser
        ? {
            id: sbUser.id,
            email: sbUser.email ?? null,
            isAnonymous: Boolean(sbUser.is_anonymous),
            provider: String(sbUser.app_metadata?.provider ?? 'email'),
          }
        : null;
      setUser(mapped);
      setAuthLoading(false);
      void loadUserScopedData(mapped);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sbUser = session?.user;
      const mapped: AuthUserState | null = sbUser
        ? {
            id: sbUser.id,
            email: sbUser.email ?? null,
            isAnonymous: Boolean(sbUser.is_anonymous),
            provider: String(sbUser.app_metadata?.provider ?? 'email'),
          }
        : null;
      setUser(mapped);
      void loadUserScopedData(mapped);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserScopedData]);

  const signInAsGuest = useCallback(async (): Promise<AuthUserState | null> => {
    if (!isSupabaseConfigured) {
      const guest = demoStore.signInGuest();
      setUser(guest);
      setCart(demoStore.getCart());
      setWishlist(demoStore.getWishlist());
      showToast('Continuing as Guest in Demo Preview.', 'info');
      return guest;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) {
      showToast(error?.message ?? 'Could not start guest session.', 'error');
      throw new Error(error?.message ?? 'Could not start guest session.');
    }

    const mapped: AuthUserState = {
      id: data.user.id,
      email: null,
      isAnonymous: true,
      provider: 'anonymous',
    };
    setUser(mapped);
    await loadUserScopedData(mapped);
    showToast('Guest access started. You can upgrade to a full account anytime.', 'success');
    return mapped;
  }, [loadUserScopedData, showToast]);

  const ensureSessionForAction = useCallback(async (): Promise<boolean> => {
    if (user) return true;
    if (!isSupabaseConfigured) {
      const guest = demoStore.signInGuest();
      setUser(guest);
      return true;
    }
    const created = await signInAsGuest();
    return Boolean(created);
  }, [signInAsGuest, user]);

  const refreshCart = useCallback(async () => {
    if (!user && isSupabaseConfigured) {
      setCart(EMPTY_CART);
      return;
    }
    setCartLoading(true);
    try {
      const next = await apiClient.getCart();
      setCart(next);
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  const refreshWishlist = useCallback(async () => {
    if (!user && isSupabaseConfigured) {
      setWishlist([]);
      return;
    }
    setWishlistLoading(true);
    try {
      const next = await apiClient.getWishlist();
      setWishlist(next);
    } finally {
      setWishlistLoading(false);
    }
  }, [user]);

  const addToCart = useCallback(
    async (variantId: string, quantity: number): Promise<boolean> => {
      try {
        const ok = await ensureSessionForAction();
        if (!ok) return false;
        const next = await apiClient.addCartItem(variantId, quantity);
        setCart(next);
        showToast('Added to your cart.', 'success');
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Unable to add item to cart.',
          'error'
        );
        return false;
      }
    },
    [ensureSessionForAction, showToast]
  );

  const updateCartItem = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        const next = await apiClient.updateCartItem(itemId, quantity);
        setCart(next);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Unable to update quantity.',
          'error'
        );
      }
    },
    [showToast]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      try {
        const next = await apiClient.removeCartItem(itemId);
        setCart(next);
        showToast('Removed item from cart.', 'info');
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Unable to remove item.',
          'error'
        );
      }
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const ok = await ensureSessionForAction();
        if (!ok) return;

        if (isWishlisted(productId)) {
          await apiClient.removeFromWishlist(productId);
          setWishlist((prev) => prev.filter((w) => w.productId !== productId));
          showToast('Removed from wishlist.', 'info');
        } else {
          const next = await apiClient.addToWishlist(productId);
          setWishlist(next);
          showToast('Saved to wishlist.', 'success');
        }
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Could not update wishlist.',
          'error'
        );
      }
    },
    [ensureSessionForAction, isWishlisted, showToast]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        const demoUser = demoStore.signInEmail(email);
        setUser(demoUser);
        showToast('Signed in (Demo Preview).', 'success');
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        throw new Error(error.message);
      }
      showToast('Welcome back to ComfortCare.', 'success');
    },
    [showToast]
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!isSupabaseConfigured) {
        const demoUser = demoStore.signInEmail(email);
        demoStore.updateProfile({ fullName });
        setUser(demoUser);
        showToast('Account created (Demo Preview).', 'success');
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/profile`,
        },
      });
      if (error) {
        throw new Error(error.message);
      }
      showToast('Account created. Check your email if confirmation is enabled.', 'success');
    },
    [showToast]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!isGoogleLoginEnabled) {
      showToast(
        'Google login is disabled until Google OAuth is configured in Supabase.',
        'info'
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  }, [showToast]);

  const upgradeGuestWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        const upgraded = demoStore.upgradeGuest(email);
        setUser(upgraded);
        showToast('Guest session upgraded to email account (Demo Preview).', 'success');
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error } = await supabase.auth.updateUser({
        email,
        password,
      });
      if (error) {
        throw new Error(error.message);
      }
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email ?? email,
          isAnonymous: false,
          provider: 'email',
        });
      }
      showToast(
        'Account linked! Your existing cart and orders have been kept.',
        'success'
      );
    },
    [showToast]
  );

  const upgradeGuestWithGoogle = useCallback(async () => {
    if (!isGoogleLoginEnabled) {
      showToast(
        'Google login is disabled until Google OAuth is configured in Supabase.',
        'info'
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) {
      demoStore.signOut();
      setUser(null);
      showToast('Signed out.', 'info');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setCart(EMPTY_CART);
    setWishlist([]);
    showToast('Signed out safely.', 'info');
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        cartLoading,
        wishlist,
        wishlistLoading,
        isDemoPreview: !isSupabaseConfigured,
        googleLoginEnabled: isGoogleLoginEnabled,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        isWishlisted,
        toggleWishlist,
        signInAsGuest,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        upgradeGuestWithEmail,
        upgradeGuestWithGoogle,
        signOut,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
