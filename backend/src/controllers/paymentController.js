import crypto from 'crypto';

// Prices live here, not in the page. The browser only ever names a plan, so
// nobody can edit an amount in devtools and pay ₹1 for Singularity.
const PLANS = {
  pro: { name: 'Pro', monthly: 1499 },
  ultimate: { name: 'Ultimate', monthly: 3999 },
  singularity: { name: 'Singularity', monthly: 9999 },
};

// A year pays for ten months rather than twelve.
const priceOf = (plan, cycle) => (cycle === 'annual' ? plan.monthly * 10 : plan.monthly);

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

const authHeader = () =>
  'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

// POST /api/payments/order
export async function createOrder(req, res) {
  if (!keyId || !keySecret) {
    return res.status(500).json({ error: 'Razorpay keys are missing from the server environment' });
  }

  const plan = PLANS[req.body.plan];
  if (!plan) return res.status(400).json({ error: 'Unknown plan' });

  // Anything that isn't an explicit "annual" is charged monthly.
  const cycle = req.body.cycle === 'annual' ? 'annual' : 'monthly';

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: authHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: priceOf(plan, cycle) * 100, // Razorpay counts in paise
        currency: 'INR',
        notes: { plan: req.body.plan, cycle },
      }),
    });
    const order = await response.json();

    if (!response.ok) {
      console.error('Razorpay order failed:', order);
      return res.status(502).json({ error: order.error?.description || 'Razorpay rejected the order' });
    }

    // The key id is public by design — the secret stays on this side.
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      plan: plan.name,
      cycle,
    });
  } catch (err) {
    console.error('Could not reach Razorpay:', err);
    res.status(502).json({ error: 'Could not reach Razorpay' });
  }
}

// POST /api/payments/verify
// Razorpay signs "<order_id>|<payment_id>" with the key secret. Recomputing it
// here is what proves the browser's success callback is genuine.
export function verifyPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing payment fields' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const given = Buffer.from(razorpay_signature);
  const mine = Buffer.from(expected);
  const verified = given.length === mine.length && crypto.timingSafeEqual(given, mine);

  if (!verified) return res.status(400).json({ verified: false, error: 'Signature mismatch' });

  console.log('Payment verified:', razorpay_payment_id);
  res.json({ verified: true, paymentId: razorpay_payment_id });
}
