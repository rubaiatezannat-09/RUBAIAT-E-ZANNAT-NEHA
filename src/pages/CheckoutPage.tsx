import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { Spinner } from '../components/ui/Spinner';
import { BRAND_CONTENT } from '../content/siteContent';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { apiClient } from '../lib/apiClient';
import { formatBdt } from '../lib/format';

export function CheckoutPage() {
  const { user, cart, cartLoading, refreshCart, signInAsGuest, isDemoPreview } =
    useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user && isDemoPreview) return;
    if (!user) return;
    apiClient
      .getProfile()
      .then((profile) => {
        if (profile.fullName) setFullName(profile.fullName);
        if (profile.phone) setPhone(profile.phone);
        if (profile.city) setCity(profile.city);
        if (profile.address) setAddress(profile.address);
      })
      .catch(() => {
        // Ignore prefill errors
      });
  }, [user, isDemoPreview]);

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Spinner label="Preparing demonstration checkout..." />
      </div>
    );
  }

  if (!user && !isDemoPreview) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Sign in or Continue as Guest for Checkout"
          description="You can complete this demonstration order as a guest without creating a password, or sign in to your account."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => void signInAsGuest()}>Continue as Guest</Button>
              <Link to="/auth?redirect=/checkout">
                <Button variant="outline">Sign In / Register</Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          title="No items in your cart"
          description="Add a ComfortCare Starter Kit, Period Shorts, or Replacement Pads before checking out."
          action={
            <Link to="/shop">
              <Button>Go to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const order = await apiClient.placeOrder({
        fullName: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });
      await refreshCart();
      showToast(`Demonstration order ${order.orderNumber} confirmed.`, 'success');
      navigate(`/order-confirmation/${order.id}`, { state: { order } });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not place demonstration order.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#68458A]">
          Demonstration Checkout · Bangladesh Delivery
        </p>
        <h1 className="mt-1.5 text-3xl font-bold text-[#23192D]">
          Delivery Details
        </h1>
        <p className="mt-2 text-sm text-[#5C4D6E]">
          {BRAND_CONTENT.checkoutDemoNotice}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
            >
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <FormField id="checkout-name" label="Full Name" required>
              <input
                id="checkout-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Recipient full name"
                className={INPUT_CLASSES}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="checkout-phone"
                label="Phone Number (Bangladesh)"
                required
              >
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  minLength={6}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXX-XXXXXX"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField id="checkout-city" label="City / District" required>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  minLength={2}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Dhaka, Chattogram, Sylhet"
                  className={INPUT_CLASSES}
                />
              </FormField>
            </div>

            <FormField id="checkout-address" label="Delivery Address" required>
              <textarea
                id="checkout-address"
                required
                minLength={5}
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, road, area, and landmark"
                className="w-full rounded-xl border border-[#E8DFF0] bg-[#FFFFFF] p-3.5 text-sm text-[#23192D] placeholder:text-[#5C4D6E]/65 focus:border-[#68458A] focus:outline-none"
              />
            </FormField>

            <FormField
              id="checkout-notes"
              label="Delivery Notes (Optional)"
              hint="Optional courier instructions such as preferred delivery time or gate call."
            >
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Call before arriving"
                className={INPUT_CLASSES}
              />
            </FormField>

            <div className="rounded-xl border border-[#E8DFF0] bg-[#D9EAF7]/35 p-4">
              <p className="text-sm font-semibold text-[#23192D]">
                Payment Method: Cash on delivery (demo)
              </p>
              <p className="mt-1 text-xs text-[#5C4D6E]">
                No card, bKash, or online payment is collected. Totals are verified on the server from catalog prices.
              </p>
            </div>

            <Button type="submit" size="lg" fullWidth loading={submitting}>
              Place Demonstration Order ({formatBdt(cart.totalBdt)})
            </Button>
          </form>
        </div>

        <aside className="lg:col-span-5 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">Order Items</h2>
          <ul className="mt-4 divide-y divide-[#E8DFF0]">
            {cart.items.map((item) => (
              <li key={item.id} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#23192D]">{item.productName}</p>
                  <p className="text-xs text-[#5C4D6E]">
                    {item.colour} · {item.size} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold tabular-nums text-[#23192D]">
                  {formatBdt(item.lineTotalBdt)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 border-t border-[#E8DFF0] pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C4D6E]">Subtotal</dt>
              <dd className="tabular-nums font-medium">{formatBdt(cart.subtotalBdt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C4D6E]">Delivery (TBC)</dt>
              <dd className="tabular-nums font-medium">
                {cart.deliveryChargeBdt === 0
                  ? 'Free'
                  : formatBdt(cart.deliveryChargeBdt)}
              </dd>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-[#E8DFF0]">
              <dt>Total (BDT)</dt>
              <dd className="tabular-nums">{formatBdt(cart.totalBdt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
