import Link from "next/link";

interface StatCardProps {
  label: string;
  value: string | number;
  href?: string;
  subtext?: string;
}

export default function StatCard({ label, value, href, subtext }: StatCardProps) {
  const content = (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-white">{value}</p>
        {subtext && <p className="mt-0.5 text-xs text-slate-500">{subtext}</p>}
      </div>
    </div>
  );

  const className =
    "rounded-lg border border-slate-800 bg-slate-900/50 p-5 transition hover:border-slate-700";

  if (href) {
    return (
      <Link href={href} className={`block ${className} hover:ring-1 hover:ring-mint-500/20`}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
