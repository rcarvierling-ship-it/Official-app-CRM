import { createServiceClient } from "@/lib/supabase/server";

export default async function AdminUsersPage() {
  const supabase = await createServiceClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, onboarding_complete, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        All platform users
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-700 dark:border-slate-700">
              <th className="p-3">Email</th>
              <th className="p-3">Name</th>
              <th className="p-3">Role</th>
              <th className="p-3">Onboarded</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((u) => (
              <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.full_name ?? "-"}</td>
                <td className="p-3">{u.role}</td>
                <td className="p-3">{u.onboarding_complete ? "Yes" : "No"}</td>
                <td className="p-3 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
