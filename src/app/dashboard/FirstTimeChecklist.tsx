import Link from "next/link";

export interface ChecklistItem {
  label: string;
  href: string;
  done: boolean;
}

interface FirstTimeChecklistProps {
  items: ChecklistItem[];
  title?: string;
}

export default function FirstTimeChecklist({ items, title = "Get started" }: FirstTimeChecklistProps) {
  const allDone = items.every((i) => i.done);
  if (allDone) return null;

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/30 p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">{title}</h3>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                item.done
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-slate-800 text-slate-400 ring-1 ring-slate-700"
              }`}
            >
              {item.done ? "✓" : i + 1}
            </span>
            {item.done ? (
              <span className="text-slate-500 line-through">{item.label}</span>
            ) : (
              <Link
                href={item.href}
                className="font-medium text-mint-400 hover:text-mint-300 hover:underline"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
