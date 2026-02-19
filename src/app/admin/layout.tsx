import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      <header className="border-b border-slate-700 bg-white dark:border-slate-800 dark:bg-slate-800">
        <div className="flex h-14 items-center gap-4 px-4">
          <Link href="/admin" className="font-bold">
            Super Admin
          </Link>
          <Link href="/dashboard" className="text-sm text-slate-400">
            ← Dashboard
          </Link>
        </div>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
