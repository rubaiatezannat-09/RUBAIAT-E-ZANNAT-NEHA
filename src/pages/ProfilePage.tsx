import React, { useEffect, useState } from 'react';
import { LogOut, Package, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { Spinner } from '../components/ui/Spinner';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { apiClient } from '../lib/apiClient';
import { formatBdt, formatOrderStatus, formatShortDate } from '../lib/format';
import type { Order } from '../shared/types';

export function ProfilePage() {
  const {
    user,
    authLoading,
    googleLoginEnabled,
    upgradeGuestWithEmail,
    upgradeGuestWithGoogle,
    signOut,
  } = useStore();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [upgradeEmail, setUpgradeEmail] = useState('');
  const [upgradePassword, setUpgradePassword] = useState('');
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([apiClient.getProfile(), apiClient.getOrders()])
      .then(([profile, orderList]) => {
        if (!active) return;
        setFullName(profile.fullName);
        setPhone(profile.phone);
        setCity(profile.city);
        setAddress(profile.address);
        setOrders(orderList);
      })
      .catch(() => {
        // Keep clean UI if session expired
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Spinner label="Loading your account..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Sign in or use Guest Access"
          description="Sign in with email or start a Guest Access session to view your profile and demonstration order history."
          action={
            <Link to="/auth">
              <Button>Go to Sign In / Guest Access</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiClient.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
      });
      showToast('Delivery details saved.', 'success');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to save profile.',
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpgradeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgrading(true);
    try {
      await upgradeGuestWithEmail(upgradeEmail.trim(), upgradePassword);
      setUpgradeEmail('');
      setUpgradePassword('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not link email account.',
        'error'
      );
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#23192D]">
            {user.isAnonymous ? 'Guest Account' : 'Your ComfortCare Profile'}
          </h1>
          <p className="mt-1 text-sm text-[#5C4D6E]">
            {user.isAnonymous
              ? 'Signed in with Guest Access. Link an email anytime without losing your cart or orders.'
              : `Signed in as ${user.email}`}
          </p>
        </div>
        <Button variant="outline" onClick={() => void signOut()}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </Button>
      </div>

      {/* Guest-to-Full Account Upgrade Card */}
      {user.isAnonymous && (
        <section className="mt-6 rounded-2xl border border-[#C8A9E8] bg-[#FFFFFF] p-6">
          <div className="flex items-start gap-3">
            <UserCheck className="h-5 w-5 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[#23192D]">
                Keep Your Cart & Orders Permanently
              </h2>
              <p className="mt-1 text-sm text-[#5C4D6E]">
                Add an email and password (or link Google once configured) to upgrade this Guest session into a permanent account while keeping your existing cart and order history.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => void handleUpgradeEmail(e)}
            className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
          >
            <FormField id="upgrade-email" label="Email" required>
              <input
                id="upgrade-email"
                type="email"
                required
                value={upgradeEmail}
                onChange={(e) => setUpgradeEmail(e.target.value)}
                placeholder="you@example.com"
                className={INPUT_CLASSES}
              />
            </FormField>
            <FormField id="upgrade-password" label="New Password" required>
              <input
                id="upgrade-password"
                type="password"
                required
                minLength={6}
                value={upgradePassword}
                onChange={(e) => setUpgradePassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={INPUT_CLASSES}
              />
            </FormField>
            <Button type="submit" loading={upgrading}>
              Upgrade Guest Account
            </Button>
          </form>

          {googleLoginEnabled && (
            <div className="mt-3">
              <Button
                variant="outline"
                onClick={() => void upgradeGuestWithGoogle()}
              >
                Link Google Account Instead
              </Button>
            </div>
          )}
        </section>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Saved Delivery Info */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">
            Saved Delivery Details
          </h2>
          <p className="mt-1 text-xs text-[#5C4D6E]">
            Optional address preferences for faster checkout in Bangladesh.
          </p>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-4 space-y-4">
            <FormField id="profile-name" label="Full Name">
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={INPUT_CLASSES}
              />
            </FormField>
            <FormField id="profile-phone" label="Phone Number">
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={INPUT_CLASSES}
              />
            </FormField>
            <FormField id="profile-city" label="City / District">
              <input
                id="profile-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={INPUT_CLASSES}
              />
            </FormField>
            <FormField id="profile-address" label="Delivery Address">
              <textarea
                id="profile-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E8DFF0] bg-[#FFFFFF] p-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
              />
            </FormField>
            <Button type="submit" loading={savingProfile}>
              Save Details
            </Button>
          </form>
        </section>

        {/* Order History */}
        <section className="lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#23192D] mb-4">
            Order History
          </h2>

          {orders.length === 0 ? (
            <EmptyState
              icon={<Package className="h-6 w-6" aria-hidden="true" />}
              title="No demonstration orders yet"
              description="Orders you place through our demonstration checkout will appear here."
              action={
                <Link to="/shop">
                  <Button>Browse Shop</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#23192D] tabular-nums">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#5C4D6E]">
                        {formatShortDate(order.createdAt)} · {formatOrderStatus(order.status)} · {order.paymentMethod}
                      </p>
                    </div>
                    <p className="text-base font-bold tabular-nums text-[#23192D]">
                      {formatBdt(order.totalBdt)}
                    </p>
                  </div>

                  <p className="mt-2 text-xs text-[#5C4D6E]">
                    {order.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#E8DFF0]">
                    <Link
                      to={`/order-confirmation/${order.id}`}
                      className="text-xs font-semibold text-[#68458A] hover:underline"
                    >
                      View Order Summary
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
