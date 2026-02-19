import { createClient } from "@/lib/supabase/server";

export async function getSubscriptionStatus(tenantId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("tenant_id", tenantId)
    .single();
  return data?.status === "active";
}
