"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface TeamFormProps {
  tenantId: string;
  team?: { id: string; name: string; level: string | null };
}

export default function TeamForm({ tenantId, team }: TeamFormProps) {
  const [name, setName] = useState(team?.name ?? "");
  const [level, setLevel] = useState(team?.level ?? "");
  const [expanded, setExpanded] = useState(!team);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(team ? `/api/teams/${team.id}` : "/api/teams", {
        method: team ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenant_id: tenantId,
          name,
          level: level || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setExpanded(false);
      if (!team) {
        setName("");
        setLevel("");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-2">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="text-sm text-mint-600 hover:underline dark:text-mint-400"
      >
        {expanded ? "Cancel" : team ? "Edit" : "+ Add Team"}
      </button>
      {expanded && (
        <>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Team name"
            required
            className="w-full rounded-lg border border-slate-600 px-3 py-2 bg-slate-800"
          />
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-lg border border-slate-600 px-3 py-2 bg-slate-800"
          >
            <option value="">Level</option>
            <option>Varsity</option>
            <option>JV</option>
            <option>Club</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-mint-500 px-3 py-2 text-sm font-medium text-slate-900 disabled:opacity-50"
          >
            {loading ? "Saving..." : team ? "Update" : "Add"}
          </button>
        </>
      )}
    </form>
  );
}
