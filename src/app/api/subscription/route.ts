import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { verifyFirebaseUser } from "@/lib/verifyUser";

export async function GET(request: Request) {
  const user = await verifyFirebaseUser(request);
  if (!user || !user.email) {
    return NextResponse.json({ plan: "basic" });
  }

  try {
    const stripe = getStripe();
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    const customer = customers.data[0];
    if (!customer) return NextResponse.json({ plan: "basic" });

    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: "all",
      limit: 10,
    });
    const active = subscriptions.data.find(
      (s) => s.status === "active" || s.status === "trialing"
    );
    if (!active) return NextResponse.json({ plan: "basic" });

    const priceId = active.items.data[0]?.price.id;
    const plan = priceId === process.env.STRIPE_PRICE_YEARLY ? "premium-plus" : "premium";
    return NextResponse.json({ plan });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not load subscription." }, { status: 500 });
  }
}