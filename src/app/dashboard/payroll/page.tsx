"use client";

import { useState } from "react";

export default function PayrollPage() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [loading, setLoading] = useState(false);
  const [csvUrl, setCsvUrl] = useState<string | null>(null);

  async function exportPayroll() {
    if (!start || !end) return;
    setLoading(true);
    setCsvUrl(null);
    try {
      const res = await fetch("/api/payroll/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ range_start: start, range_end: end }),
      });
      const data = await res.json();
      if (data.url) setCsvUrl(data.url);
      else if (data.csv) {
        const blob = new Blob([data.csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        setCsvUrl(url);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Payroll Export</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Export completed assignments for date range
      </p>

      <div className="mt-6 flex flex-wrap gap-4">
        <div>
          <label className="mb-1 block text-sm">Start date</label>
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">End date</label>
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={exportPayroll}
            disabled={loading || !start || !end}
            className="rounded-lg bg-mint-500 px-4 py-2 font-medium text-slate-900 disabled:opacity-50"
          >
            {loading ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {csvUrl && (
        <div className="mt-6">
          <a
            href={csvUrl}
            download="payroll-export.csv"
            className="text-mint-600 hover:underline dark:text-mint-400"
          >
            Download CSV
          </a>
        </div>
      )}
    </div>
  );
}
