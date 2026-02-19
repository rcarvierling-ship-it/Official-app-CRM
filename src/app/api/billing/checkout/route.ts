import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

async function getStripe() {
  const Stripe = (await import("stripe")).default;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY not configured");
  return new Stripe(key);
}

const PLAN_PRICES: Record<string, string> = {
  starter: process.env.STRIPE_STARTER_PRICE_ID ?? "price_starter",
  pro: process.env.STRIPE_PRO_PRICE_ID ?? "price_pro",
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const plan = body.plan ?? "starter";
  const priceId = PLAN_PRICES[plan] ?? PLAN_PRICES.starter;

  const { data: profile } = await supabase
    .from("profiles")
    .select("default_tenant_id")
    .eq("id", user.id)
    .single();

  const tenantId = profile?.default_tenant_id;
  if (!tenantId) {
    return NextResponse.json(
      { error: "No tenant selected" },
      { status: 400 }
    );
  }

  const stripe = await getStripe();

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("tenant_id", tenantId)
    .single();

  let customerId = sub?.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      metadata: { tenant_id: tenantId },
    });
    customerId = customer.id;
    await supabase
      .from("subscriptions")
      .upsert(
        {
          tenant_id: tenantId,
          stripe_customer_id: customerId,
          status: "inactive",
        },
        { onConflict: "tenant_id" }
      );
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${request.nextUrl.origin}/dashboard/billing?success=1`,
    cancel_url: `${request.nextUrl.origin}/dashboard/billing?canceled=1`,
    metadata: { tenant_id: tenantId, plan },
    subscription_data: { metadata: { tenant_id: tenantId, plan } },
  });

  return NextResponse.json({ url: session.url });
}
