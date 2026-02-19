import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LandingGraphics from "./LandingGraphics";
import MarketingContent from "./MarketingContent";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="relative min-h-screen bg-[#030712]">
      <LandingGraphics />
      <MarketingContent />
    </div>
  );
}
