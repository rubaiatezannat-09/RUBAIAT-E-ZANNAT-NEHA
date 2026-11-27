import { ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { SafeImage } from '../components/ui/SafeImage';
import { Spinner } from '../components/ui/Spinner';
import { BRAND_CONTENT } from '../content/siteContent';
import { useStore } from '../context/StoreContext';
import { formatBdt } from '../lib/format';

export function CartPage() {
  const {
    user,
    cart,
    cartLoading,
    updateCartItem,
    removeCartItem,
    signInAsGuest,
    isDemoPreview,
  } = useStore();
  const navigate = useNavigate();

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Spinner label="Loading your shopping cart..." />
      </div>
    );
  }

  if (!user && !isDemoPreview) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="Start your cart with Guest Access or Sign In"
          description="You can browse freely without an account. To save items in your cart and test demonstration checkout, continue as a guest in one click or sign in."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => void signInAsGuest()}>Continue as Guest</Button>
              <Link to="/auth">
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
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="Your cart is empty"
          description="Explore ComfortCare Period Shorts, Replacement Pads, and Starter Kits to begin."
          action={
            <Link to="/shop">
              <Button>Browse Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-[#23192D]">Shopping Cart</h1>
      <p className="mt-1 text-sm text-[#5C4D6E]">
        {BRAND_CONTENT.deliveryChargeNote}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-4 sm:p-5"
            >
              <Link
                to={`/product/${item.productSlug}`}
                className="w-full sm:w-32 aspect-[4/3] overflow-hidden rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] shrink-0"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  fallbackTitle={item.productName}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-[#23192D]">
                      <Link
                        to={`/product/${item.productSlug}`}
                        className="hover:text-[#68458A]"
                      >
                        {item.productName}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-[#5C4D6E]">
                      {item.colour} · {item.size} · {item.fit} fit
                    </p>
                    <p className="mt-1 text-sm font-medium tabular-nums text-[#5C4D6E]">
                      {formatBdt(item.unitPriceBdt)} each
                    </p>
                  </div>
                  <p className="text-base font-bold tabular-nums text-[#23192D]">
                    {formatBdt(item.lineTotalBdt)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E8DFF0]">
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.min(20, Math.max(1, item.stockAvailable))}
                    onChange={(next) => void updateCartItem(item.id, next)}
                    label={`Quantity for ${item.productName}`}
                  />
                  <button
                    type="button"
                    onClick={() => void removeCartItem(item.id)}
                    aria-label={`Remove ${item.productName} from cart`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#5C4D6E] hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">Order Summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C4D6E]">
                Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})
              </dt>
              <dd className="font-semibold tabular-nums text-[#23192D]">
                {formatBdt(cart.subtotalBdt)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C4D6E]">Delivery (Bangladesh TBC)</dt>
              <dd className="font-semibold tabular-nums text-[#23192D]">
                {cart.deliveryChargeBdt === 0
                  ? 'Free'
                  : formatBdt(cart.deliveryChargeBdt)}
              </dd>
            </div>
            <div className="border-t border-[#E8DFF0] pt-3 flex justify-between text-base font-bold text-[#23192D]">
              <dt>Estimated Total</dt>
              <dd className="tabular-nums">{formatBdt(cart.totalBdt)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-xl bg-[#FFF9F2] border border-[#E8DFF0] p-3 text-xs text-[#5C4D6E]">
            {BRAND_CONTENT.checkoutDemoNotice}
          </p>

          <div className="mt-5">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout (Demo)
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
