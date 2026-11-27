import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { apiClient } from '../lib/apiClient';
import { formatBdt, formatOrderStatus, formatShortDate } from '../lib/format';
import type { Order } from '../shared/types';

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order ?? null;

  const [order, setOrder] = useState<Order | null>(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (stateOrder || !id) {
      setLoading(false);
      return;
    }
    let active = true;
    apiClient
      .getOrderById(id)
      .then((found) => {
        if (active) setOrder(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, stateOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Spinner label="Loading order confirmation..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Order not found"
          description="We could not locate that order for your account."
          action={
            <Link to="/profile">
              <Button>View Order History</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#68458A]">
              {formatOrderStatus(order.status)} · {formatShortDate(order.createdAt)}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#23192D]">
              Order {order.orderNumber} Confirmed
            </h1>
            <p className="mt-1.5 text-sm text-[#5C4D6E]">
              Payment method: <strong>{order.paymentMethod}</strong>. Thank you for testing ComfortCare.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FFF9F2] border border-[#E8DFF0] p-4 text-sm">
          <div>
            <p className="font-semibold text-[#23192D]">Delivery Recipient</p>
            <p className="mt-1 text-[#5C4D6E]">{order.fullName}</p>
            <p className="text-[#5C4D6E]">{order.phone}</p>
          </div>
          <div>
            <p className="font-semibold text-[#23192D]">Delivery Address</p>
            <p className="mt-1 text-[#5C4D6E]">{order.address}</p>
            <p className="text-[#5C4D6E]">{order.city}, Bangladesh</p>
            {order.notes && (
              <p className="mt-1 text-xs text-[#5C4D6E]">Note: {order.notes}</p>
            )}
          </div>
        </div>

        <h2 className="mt-6 text-base font-semibold text-[#23192D]">
          Items Ordered
        </h2>
        <ul className="mt-3 divide-y divide-[#E8DFF0]">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 flex justify-between gap-4 text-sm">
              <div>
                <p className="font-semibold text-[#23192D]">{item.productName}</p>
                <p className="text-xs text-[#5C4D6E]">
                  {item.variantSummary} · {formatBdt(item.unitPriceBdt)} × {item.quantity}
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
            <dd className="tabular-nums font-medium">{formatBdt(order.subtotalBdt)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5C4D6E]">Delivery Charge</dt>
            <dd className="tabular-nums font-medium">
              {order.deliveryChargeBdt === 0 ? 'Free' : formatBdt(order.deliveryChargeBdt)}
            </dd>
          </div>
          <div className="flex justify-between text-base font-bold pt-2 border-t border-[#E8DFF0]">
            <dt>Order Total (BDT)</dt>
            <dd className="tabular-nums">{formatBdt(order.totalBdt)}</dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/profile">
            <Button variant="primary">View Order History</Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
