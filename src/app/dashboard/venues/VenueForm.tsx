"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface VenueFormProps {
  tenantId: string;
  venue?: { id: string; name: string; address: string | null; notes: string | null };
}

export default function VenueForm({ tenantId, venue }: VenueFormProps) {
  const [name, setName] = useState(venue?.name ?? "");
  const [address, setAddress] = useState(venue?.address ?? "");
  const [notes, setNotes] = useState(venue?.notes ?? "");
  const [expanded, setExpanded] = useState(!venue);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(venue ? `/api/venues/${venue.id}` : "/api/venues", {
        method: venue ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenant_id: tenantId, name, address: address || null, notes: notes || null }),
      });
      if (!res.ok) throw new Error("Failed");
      setExpanded(false);
      if (!venue) {
        setName("");
        setAddress("");
        setNotes("");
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
        {expanded ? "Cancel" : venue ? "Edit" : "+ Add Venue"}
      </button>
      {expanded && (
        <>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Venue name"
            required
            className="w-full rounded-lg border border-slate-600 px-3 py-2 bg-slate-800"
          />
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Address"
            className="w-full rounded-lg border border-slate-600 px-3 py-2 bg-slate-800"
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes"
            className="w-full rounded-lg border border-slate-600 px-3 py-2 bg-slate-800"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-mint-500 px-3 py-2 text-sm font-medium text-slate-900 disabled:opacity-50"
          >
            {loading ? "Saving..." : venue ? "Update" : "Add"}
          </button>
        </>
      )}
    </form>
  );
}
