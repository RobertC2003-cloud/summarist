import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  return new Stripe(key);
}

export async function getOrCreateCustomer(
  stripe: Stripe,
  user: { uid: string; email: string }
) {
  const existing = await stripe.customers.list({ email: user.email, limit: 1 });
  if (existing.data[0]) return existing.data[0];

  return stripe.customers.create({
    email: user.email,
    metadata: { firebaseUID: user.uid },
  });
}