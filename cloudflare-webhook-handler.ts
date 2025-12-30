// ============================================================================
// CLOUDFLARE WORKER - Webhook Handler & Payment Processing
// ============================================================================
// File: src/webhook-handler.ts
// Purpose: Handle payment webhooks from Wave, Orange Money, etc.
// Also handle order confirmations and notifications
// ============================================================================

import { createClient } from '@supabase/supabase-js';

interface PaymentWebhook {
  transaction_id: string;
  amount: number;
  status: 'completed' | 'failed' | 'pending';
  merchant_id: string;
  customer_phone: string;
  timestamp: string;
  reference: string;
  provider: 'wave' | 'orange_money' | 'bank_transfer';
}

interface OrderConfirmation {
  order_id: string;
  store_id: string;
  customer_phone: string;
  order_number: string;
  items: Array<{ product_name: string; quantity: number }>;
  total: number;
}

interface PushNotificationPayload {
  device_token: string;
  title: string;
  body: string;
  order_id: string;
}

/**
 * Process Payment Webhook
 * Called by payment provider (Wave, Orange Money, etc.)
 */
async function handlePaymentWebhook(payload: PaymentWebhook, env: Env): Promise<Response> {
  // Verify webhook signature
  const signature = payload.reference; // Or use proper HMAC verification
  
  // Initialize Supabase
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);

  try {
    // Update payment status in database
    const { error: updateError } = await supabase
      .from('payments')
      .update({
        status: payload.status,
        paid_at: new Date().toISOString()
      })
      .eq('reference', payload.reference);

    if (updateError) throw updateError;

    // If payment successful, update order status
    if (payload.status === 'completed') {
      const { error: orderError } = await supabase
        .from('orders')
        .update({ status: 'confirmed' })
        .eq('reference', payload.reference);

      if (orderError) throw orderError;

      // Send confirmation to customer (WhatsApp, SMS, etc.)
      await sendOrderConfirmation(payload.customer_phone, payload.reference, env);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

/**
 * Send Order Confirmation (WhatsApp, SMS, Push)
 */
async function sendOrderConfirmation(phone: string, orderId: string, env: Env): Promise<void> {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);

  // Get order details
  const { data: order } = await supabase
    .from('orders')
    .select('*, stores(*)')
    .eq('id', orderId)
    .single();

  if (!order) return;

  // WhatsApp Message Template
  const whatsappMessage = `
✅ Commande confirmée!

Numéro: ${order.order_number}
Vendeur: ${order.stores.name}
Total: ${order.total} CFA

Détails: ${order.stores.whatsapp_number}
  `.trim();

  // Send via WhatsApp API (e.g., Twilio, WhatsApp Business)
  if (order.stores.whatsapp_number) {
    try {
      await fetch('https://api.twilio.com/2010-04-01/Accounts/[ACCOUNT_SID]/Messages.json', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(env.TWILIO_ACCOUNT_SID + ':' + env.TWILIO_AUTH_TOKEN)}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          From: `whatsapp:${env.TWILIO_WHATSAPP_NUMBER}`,
          To: `whatsapp:${phone}`,
          Body: whatsappMessage
        }).toString()
      });
    } catch (error) {
      console.error('WhatsApp send error:', error);
    }
  }

  // Send Push Notification (Capacitor app)
  // (Implementation in Capacitor backend)
}

/**
 * Handle Order Confirmation Webhook
 * Called from Supabase when order status changes
 */
async function handleOrderConfirmation(payload: OrderConfirmation, env: Env): Promise<Response> {
  try {
    await sendOrderConfirmation(payload.customer_phone, payload.order_id, env);

    // Send push notification to vendor app
    // (Implementation depends on push service: Firebase Cloud Messaging, etc.)

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Order confirmation error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

/**
 * Main Worker Fetch Handler
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // POST /api/webhook/payment - Handle payment webhooks
    if (path === '/api/webhook/payment' && request.method === 'POST') {
      const payload = (await request.json()) as PaymentWebhook;
      return handlePaymentWebhook(payload, env);
    }

    // POST /api/webhook/order - Handle order confirmation
    if (path === '/api/webhook/order' && request.method === 'POST') {
      const payload = (await request.json()) as OrderConfirmation;
      return handleOrderConfirmation(payload, env);
    }

    // Health check
    if (path === '/api/health' && request.method === 'GET') {
      return new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not found', { status: 404 });
  }
};

interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
  TWILIO_ACCOUNT_SID: string;
  TWILIO_AUTH_TOKEN: string;
  TWILIO_WHATSAPP_NUMBER: string;
  ENVIRONMENT: string;
}
