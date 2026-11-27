import type { VercelRequest, VercelResponse } from '@vercel/node';
import { methodNotAllowed, sendError, sendSuccess } from '../_lib/http.js';
import { requireAuthenticatedUser } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const { data, error } = await auth.supabase
    .from('orders')
    .select(
      `
      id, order_number, user_id, status, payment_method, full_name, phone,
      address, city, notes, subtotal_bdt, delivery_charge_bdt, total_bdt, created_at,
      order_items (
        id, order_id, product_id, variant_id, product_name, variant_summary,
        unit_price_bdt, quantity, line_total_bdt, image_url
      )
    `
    )
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return sendError(res, 500, 'ORDERS_FETCH_FAILED', error.message);
  }

  const orders = (data ?? []).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    status: row.status,
    paymentMethod: row.payment_method,
    fullName: row.full_name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    notes: row.notes,
    subtotalBdt: row.subtotal_bdt,
    deliveryChargeBdt: row.delivery_charge_bdt,
    totalBdt: row.total_bdt,
    createdAt: row.created_at,
    items: (row.order_items ?? []).map((item) => ({
      id: item.id,
      orderId: item.order_id,
      productId: item.product_id,
      variantId: item.variant_id,
      productName: item.product_name,
      variantSummary: item.variant_summary,
      unitPriceBdt: item.unit_price_bdt,
      quantity: item.quantity,
      lineTotalBdt: item.line_total_bdt,
      imageUrl: item.image_url,
    })),
  }));

  return sendSuccess(res, orders);
}
