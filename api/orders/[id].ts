import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import {
  getQueryString,
  methodNotAllowed,
  sendError,
  sendSuccess,
} from '../_lib/http.js';
import { requireAuthenticatedUser } from '../_lib/supabase.js';

const orderIdSchema = z.string().uuid('Invalid order ID.');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const parsedId = orderIdSchema.safeParse(getQueryString(req.query.id));
  if (!parsedId.success) {
    return sendError(res, 400, 'INVALID_ORDER_ID', 'Order ID is invalid.');
  }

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
    .eq('id', parsedId.data)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (error) {
    return sendError(res, 500, 'ORDER_FETCH_FAILED', error.message);
  }

  if (!data) {
    return sendError(res, 404, 'ORDER_NOT_FOUND', 'Order was not found.');
  }

  return sendSuccess(res, {
    id: data.id,
    orderNumber: data.order_number,
    userId: data.user_id,
    status: data.status,
    paymentMethod: data.payment_method,
    fullName: data.full_name,
    phone: data.phone,
    address: data.address,
    city: data.city,
    notes: data.notes,
    subtotalBdt: data.subtotal_bdt,
    deliveryChargeBdt: data.delivery_charge_bdt,
    totalBdt: data.total_bdt,
    createdAt: data.created_at,
    items: (data.order_items ?? []).map((item) => ({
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
  });
}
