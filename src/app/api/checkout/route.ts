import { NextResponse } from "next/server";
import { getOrCreateCustomer, getStripe } from "@/lib/stripe";
import { verifyFirebaseUser } from "@/lib/verifyUser";

export async function POST(request: Request) {
  const user = await verifyFirebaseUser(request);
  if (!user || !user.email) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { plan } = (await request.json()) as { plan?: string };
  const priceId =
    plan === "yearly"
      ? process.env.STRIPE_PRICE_YEARLY
      : plan === "monthly"
      ? process.env.STRIPE_PRICE_MONTHLY
      : undefined;

  if (!priceId) {
    return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const customer = await getOrCreateCustomer(stripe, {
      uid: user.uid,
      email: user.email,
    });
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customer.id,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: plan === "yearly" ? { trial_period_days: 7 } : undefined,
      success_url: `${origin}/settings`,
      cancel_url: `${origin}/choose-plan`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}