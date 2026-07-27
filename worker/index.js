// The deployed site's server.
//
// Cloudflare Workers can't run Express, so the API routes the frontend actually
// calls are reimplemented here. backend/ stays as-is: it's the local dev server
// that Vite proxies to on port 5000.
//
// Razorpay needs two secrets, set on the Worker rather than kept in this repo:
//   npx wrangler secret put RAZORPAY_KEY_ID
//   npx wrangler secret put RAZORPAY_KEY_SECRET

// Prices live here, not in the page. The browser only ever names a plan, so
// nobody can edit an amount in devtools and pay ₹1 for Singularity.
const PLANS = {
  pro: { name: 'Pro', monthly: 1499 },
  ultimate: { name: 'Ultimate', monthly: 3999 },
  singularity: { name: 'Singularity', monthly: 9999 },
};

// A year pays for ten months rather than twelve.
const priceOf = (plan, cycle) => (cycle === 'annual' ? plan.monthly * 10 : plan.monthly);

// POST /api/payments/order
async function createOrder(request, env) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return Response.json({ error: 'Razorpay keys are missing from the Worker environment' }, { status: 500 });
  }

  const body = await request.json().catch(() => ({}));
  const plan = PLANS[body.plan];
  if (!plan) return Response.json({ error: 'Unknown plan' }, { status: 400 });

  // Anything that isn't an explicit "annual" is charged monthly.
  const cycle = body.cycle === 'annual' ? 'annual' : 'monthly';

  const auth = 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);

  let order;
  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: priceOf(plan, cycle) * 100, // Razorpay counts in paise
        currency: 'INR',
        notes: { plan: body.plan, cycle },
      }),
    });
    order = await response.json();

    if (!response.ok) {
      console.error('Razorpay order failed:', order);
      return Response.json({ error: order.error?.description || 'Razorpay rejected the order' }, { status: 502 });
    }
  } catch (err) {
    console.error('Could not reach Razorpay:', err);
    return Response.json({ error: 'Could not reach Razorpay' }, { status: 502 });
  }

  // The key id is public by design — the secret stays on this side.
  return Response.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: env.RAZORPAY_KEY_ID,
    plan: plan.name,
    cycle,
  });
}

// POST /api/payments/verify
// Razorpay signs "<order_id>|<payment_id>" with the key secret. Recomputing it
// here is what proves the browser's success callback is genuine.
async function verifyPayment(request, env) {
  if (!env.RAZORPAY_KEY_SECRET) {
    return Response.json({ verified: false, error: 'Razorpay keys are missing from the Worker environment' }, { status: 500 });
  }

  const body = await request.json().catch(() => ({}));
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return Response.json({ verified: false, error: 'Missing payment fields' }, { status: 400 });
  }

  // Web Crypto rather than node:crypto — it's what the Workers runtime gives us.
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    bytes.encode(env.RAZORPAY_KEY_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signed = await crypto.subtle.sign('HMAC', key, bytes.encode(`${razorpay_order_id}|${razorpay_payment_id}`));
  const expected = [...new Uint8Array(signed)].map((b) => b.toString(16).padStart(2, '0')).join('');

  const given = bytes.encode(razorpay_signature);
  const mine = bytes.encode(expected);
  const verified = given.byteLength === mine.byteLength && crypto.subtle.timingSafeEqual(given, mine);

  if (!verified) return Response.json({ verified: false, error: 'Signature mismatch' }, { status: 400 });

  console.log('Payment verified:', razorpay_payment_id);
  return Response.json({ verified: true, paymentId: razorpay_payment_id });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const post = request.method === 'POST';

    // Health check, so you can confirm the API is alive.
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return Response.json({ status: 'ok' });
    }

    // POST /api/users -> the username screen in src/App.jsx posts here.
    if (url.pathname === '/api/users' && post) {
      const body = await request.json().catch(() => ({}));
      const username = (body.username || '').trim();

      if (!username) {
        return Response.json({ error: 'Username is required' }, { status: 400 });
      }

      return Response.json({ message: 'Username saved', username }, { status: 201 });
    }

    // The checkout page in public/experiences/work/ posts to both of these.
    if (url.pathname === '/api/payments/order' && post) return createOrder(request, env);
    if (url.pathname === '/api/payments/verify' && post) return verifyPayment(request, env);

    // An unmatched /api path is a bug, not a page — say so, instead of handing
    // back HTML that the caller will then try to parse as JSON.
    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: 'No such API route' }, { status: 404 });
    }

    // Everything else is a request for a built file (index.html, /assets/*, ...).
    return env.ASSETS.fetch(request);
  },
};
