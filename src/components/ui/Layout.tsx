import React, { useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BRAND_CONTENT } from '../../content/siteContent';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { apiClient } from '../../lib/apiClient';
import { Button } from './Button';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About Us' },
  { to: '/period-education', label: 'Period Education' },
  { to: '/contact', label: 'Contact' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, cart, wishlist, isDemoPreview } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || subscribing) return;
    setSubscribing(true);
    try {
      const res = await apiClient.subscribeNewsletter(newsletterEmail.trim());
      showToast(res.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to subscribe right now.',
        'error'
      );
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F2] text-[#23192D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#68458A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#FFFFFF]"
      >
        Skip to main content
      </a>

      {isDemoPreview && (
        <div
          role="note"
          className="bg-[#D9EAF7] border-b border-[#C8A9E8]/50 px-4 py-1.5 text-center text-xs font-medium text-[#23192D]"
        >
          <span>{BRAND_CONTENT.demoBannerText}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 h-16 border-b border-[#E8DFF0] bg-[#FFFFFF]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-[#68458A] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {BRAND_CONTENT.name}
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-semibold whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-[#68458A] border-[#68458A]'
                      : 'text-[#5C4D6E] border-transparent hover:text-[#23192D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Utility Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? 'Close product search' : 'Search products'}
              aria-expanded={searchOpen}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#23192D] hover:bg-[#FFF9F2] cursor-pointer"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#23192D] hover:bg-[#FFF9F2]"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F3D4E0] text-[#23192D] text-[11px] font-bold tabular-nums flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart (${cart.itemCount} items)`}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#23192D] hover:bg-[#FFF9F2]"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {cart.itemCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#68458A] text-[#FFFFFF] text-[11px] font-bold tabular-nums flex items-center justify-center">
                  {cart.itemCount}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              aria-label={user ? 'Account and order history' : 'Sign in or continue as guest'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#23192D] hover:bg-[#FFF9F2]"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#23192D] hover:bg-[#FFF9F2] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Inline Expandable Search Bar */}
        {searchOpen && (
          <div className="border-b border-[#E8DFF0] bg-[#FFFFFF] px-4 py-3 shadow-sm">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-2"
              role="search"
              aria-label="Search ComfortCare products"
            >
              <label htmlFor="header-search-input" className="sr-only">
                Search products
              </label>
              <input
                id="header-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search period shorts, starter kit, pads..."
                className="flex-1 min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-4 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
              />
              <Button type="submit" variant="primary">
                Search
              </Button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-b border-[#E8DFF0] bg-[#FFFFFF] px-4 py-4 shadow-md"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] flex items-center rounded-xl px-3.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-[#C8A9E8]/30 text-[#68458A]'
                        : 'text-[#23192D] hover:bg-[#FFF9F2]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/parents-caregivers"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center rounded-xl px-3.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-[#C8A9E8]/30 text-[#68458A]'
                      : 'text-[#23192D] hover:bg-[#FFF9F2]'
                  }`
                }
              >
                Parents & Caregivers
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 border-t border-[#E8DFF0] bg-[#FFFFFF]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Summary */}
            <div className="md:col-span-4">
              <Link
                to="/"
                className="text-xl font-bold text-[#68458A]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {BRAND_CONTENT.name}
              </Link>
              <p className="mt-2 text-sm font-medium text-[#23192D]">
                {BRAND_CONTENT.tagline}
              </p>
              <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">
                Inclusive wearable period care in Bangladesh. Soft cotton period shorts with an inner pad pocket, replacement pads, and visual care guides.
              </p>
            </div>

            {/* Explore Links */}
            <div className="md:col-span-2">
              <h2 className="text-sm font-semibold text-[#23192D]">Explore</h2>
              <ul className="mt-3 space-y-2 text-sm text-[#5C4D6E]">
                <li>
                  <Link to="/shop" className="hover:text-[#68458A] inline-block py-1">
                    Shop All
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-[#68458A] inline-block py-1">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/period-education" className="hover:text-[#68458A] inline-block py-1">
                    Period Education
                  </Link>
                </li>
                <li>
                  <Link to="/parents-caregivers" className="hover:text-[#68458A] inline-block py-1">
                    Parents & Caregivers
                  </Link>
                </li>
              </ul>
            </div>

            {/* Policies & Support */}
            <div className="md:col-span-2">
              <h2 className="text-sm font-semibold text-[#23192D]">Support & Policies</h2>
              <ul className="mt-3 space-y-2 text-sm text-[#5C4D6E]">
                <li>
                  <Link to="/contact" className="hover:text-[#68458A] inline-block py-1">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/policies/shipping" className="hover:text-[#68458A] inline-block py-1">
                    Shipping (TBC)
                  </Link>
                </li>
                <li>
                  <Link to="/policies/returns" className="hover:text-[#68458A] inline-block py-1">
                    Returns & Hygiene (TBC)
                  </Link>
                </li>
                <li>
                  <Link to="/policies/privacy" className="hover:text-[#68458A] inline-block py-1">
                    Privacy Policy (TBC)
                  </Link>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="md:col-span-4">
              <h2 className="text-sm font-semibold text-[#23192D]">
                Stay Updated
              </h2>
              <p className="mt-2 text-sm text-[#5C4D6E]">
                Receive calm updates on launch availability in Bangladesh and new visual guides.
              </p>
              <form
                onSubmit={(e) => void handleNewsletterSubmit(e)}
                className="mt-3 flex flex-col sm:flex-row gap-2"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for updates
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-3.5 text-sm text-[#23192D] placeholder:text-[#5C4D6E]/70 focus:border-[#68458A] focus:outline-none"
                />
                <Button type="submit" loading={subscribing}>
                  Subscribe
                </Button>
              </form>
              <p className="mt-4 text-xs text-[#5C4D6E]">
                Social channels (to be confirmed): Instagram · Facebook · YouTube
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-[#E8DFF0] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C4D6E]">
            <p>© {new Date().getFullYear()} {BRAND_CONTENT.name} — Wearable Period Care, Bangladesh.</p>
            <p>All BDT prices and policies shown are placeholders to be confirmed.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
