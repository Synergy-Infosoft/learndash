import { env } from '../config/env';
import { v4 as uuidv4 } from 'uuid';

export interface CreateOrderResult {
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
}

// TODO: Switch to live Razorpay key in production (RAZORPAY_KEY_ID_LIVE)
// razorpayInstance = new Razorpay({ key_id: env.RAZORPAY_KEY_ID_LIVE, key_secret: env.RAZORPAY_KEY_SECRET_LIVE });

export const createRazorpayOrder = async (
  amount: number,
  currency: string = 'INR'
): Promise<CreateOrderResult> => {
  if (env.USE_MOCK_SERVICES) {
    const mockOrderId = `order_mock_${uuidv4().slice(0, 8)}`;
    console.log('═══════════════════════════════════════');
    console.log('💰 MOCK RAZORPAY ORDER CREATED');
    console.log(`Order ID: ${mockOrderId}`);
    console.log(`Amount: ${amount} ${currency}`);
    // Note: Razorpay supports international card payments automatically if enabled in the dashboard.
    // Ensure 'International Payments' are active in your Razorpay account settings.
    console.log('═══════════════════════════════════════');
    return {
      orderId: mockOrderId,
      amount,
      currency,
      keyId: 'rzp_test_mock',
    };
  }

  // Real Razorpay integration (dynamic import to avoid requiring the package in mock mode)
  const Razorpay = (await import('razorpay')).default;
  const razorpay = new Razorpay({
    key_id: env.RAZORPAY_KEY_ID!,
    key_secret: env.RAZORPAY_KEY_SECRET!,
  });

  const order = await razorpay.orders.create({
    amount: amount * 100, // Razorpay expects paise
    currency,
    receipt: `receipt_${uuidv4().slice(0, 8)}`,
  });

  return {
    orderId: order.id,
    amount,
    currency,
    keyId: env.RAZORPAY_KEY_ID!,
  };
};

export const verifyRazorpayPayment = async (
  orderId: string,
  paymentId: string,
  signature: string
): Promise<boolean> => {
  if (env.USE_MOCK_SERVICES) {
    console.log('═══════════════════════════════════════');
    console.log('✅ MOCK PAYMENT VERIFICATION: SUCCESS');
    console.log(`Order: ${orderId} | Payment: ${paymentId}`);
    console.log('═══════════════════════════════════════');
    return true;
  }

  // Real verification
  const crypto = await import('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return expectedSignature === signature;
};
