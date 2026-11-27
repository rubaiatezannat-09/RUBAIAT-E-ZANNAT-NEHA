import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { buildCartSummary, getOrCreateUserCartId } from './_lib/catalog.js';
import {
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from './_lib/http.js';
import { calculateDeliveryChargeBdt, generateOrderNumber } from './_lib/pricing.js';
import { requireAuthenticatedUser } from './_lib/supabase.js';

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  phone: z
    .string()
    .trim()
    .min(6, 'Please enter a valid Bangladesh phone number.')
    .max(30),
  address: z.string().trim().min(5, 'Please enter your delivery address.').max(300),
  city: z.string().trim().min(2, 'Please enter your city or district.').max(80),
  notes: z.string().trim().max(400).optional().default(''),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const body = parseJsonBody(req);
  if (body === null) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Please check your delivery details.'
    );
  }

  const { supabase, user } = auth;

  try {
    const cartId = await getOrCreateUserCartId(supabase, user.id);
    const cart = await buildCartSummary(supabase, cartId);

    if (cart.items.length === 0) {
      return sendError(
        res,
        400,
        'EMPTY_CART',
        'Your cart is empty. Please add an item before placing a demonstration order.'
      );
    }

    // Re-validate stock from server cart summary
    for (const item of cart.items) {
      if (item.quantity > item.stockAvailable) {
        return sendError(
          res,
          409,
          'OUT_OF_STOCK',
          `${item.productName} (${item.colour}, ${item.size}) only has ${item.stockAvailable} in stock.`
        );
      }
    }

    // Server-authoritative totals (ignores any client-submitted totals)
    const subtotalBdt = cart.items.reduce((sum, i) => sum + i.unitPriceBdt * i.quantity, 0);
    const deliveryChargeBdt = calculateDeliveryChargeBdt(subtotalBdt);
    const totalBdt = subtotalBdt + deliveryChargeBdt;
    const orderNumber = generateOrderNumber();

    const { data: orderRow, error: orderErr } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        status: 'confirmed_demo',
        payment_method: 'Cash on delivery (demo)',
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        address: parsed.data.address,
        city: parsed.data.city,
        notes: parsed.data.notes ?? '',
        subtotal_bdt: subtotalBdt,
        delivery_charge_bdt: deliveryChargeBdt,
        total_bdt: totalBdt,
      })
      .select('*')
      .single();

    if (orderErr || !orderRow) {
      return sendError(
        res,
        500,
        'ORDER_CREATE_FAILED',
        orderErr?.message ?? 'Could not create demonstration order.'
      );
    }

    const orderItemsPayload = cart.items.map((item) => ({
      order_id: orderRow.id,
      product_id: item.productId,
      variant_id: item.variantId,
      product_name: item.productName,
      variant_summary: `${item.colour} · ${item.size} · ${item.fit}`,
      unit_price_bdt: item.unitPriceBdt,
      quantity: item.quantity,
      line_total_bdt: item.unitPriceBdt * item.quantity,
      image_url: item.imageUrl,
    }));

    const { data: insertedItems, error: itemsErr } = await supabase
      .from('order_items')
      .insert(orderItemsPayload)
      .select('*');

    if (itemsErr) {
      return sendError(res, 500, 'ORDER_ITEMS_FAILED', itemsErr.message);
    }

    // Clear cart items after successful order creation
    await supabase.from('cart_items').delete().eq('cart_id', cartId);

    // Save contact delivery preferences on profile for future convenience
    await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
          city: parsed.data.city,
          address: parsed.data.address,
          is_guest: Boolean(user.is_anonymous),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    return sendSuccess(
      res,
      {
        id: orderRow.id,
        orderNumber: orderRow.order_number,
        userId: orderRow.user_id,
        status: orderRow.status,
        paymentMethod: orderRow.payment_method,
        fullName: orderRow.full_name,
        phone: orderRow.phone,
        address: orderRow.address,
        city: orderRow.city,
        notes: orderRow.notes,
        subtotalBdt: orderRow.subtotal_bdt,
        deliveryChargeBdt: orderRow.delivery_charge_bdt,
        totalBdt: orderRow.total_bdt,
        createdAt: orderRow.created_at,
        items: (insertedItems ?? []).map((row) => ({
          id: row.id,
          orderId: row.order_id,
          productId: row.product_id,
          variantId: row.variant_id,
          productName: row.product_name,
          variantSummary: row.variant_summary,
          unitPriceBdt: row.unit_price_bdt,
          quantity: row.quantity,
          lineTotalBdt: row.line_total_bdt,
          imageUrl: row.image_url,
        })),
      },
      201
    );
  } catch (err) {
    return sendError(
      res,
      500,
      'CHECKOUT_FAILED',
      err instanceof Error ? err.message : 'Unable to complete demonstration checkout.'
    );
  }
}
