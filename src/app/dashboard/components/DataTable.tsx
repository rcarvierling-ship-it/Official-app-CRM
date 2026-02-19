export function DataTable({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-lg border border-slate-800 bg-slate-900/30 ${className}`}
    >
      {children}
    </div>
  );
}

export function DataTableHeader({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border-b border-slate-800 bg-slate-900/50 px-5 py-3 ${className}`}
    >
      {children}
    </div>
  );
}

export function DataTableRow({
  children,
  href,
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  className?: string;
}) {
  const base = "flex items-center gap-4 border-b border-slate-800/50 px-5 py-4 last:border-0 transition hover:bg-slate-800/30";
  if (href) {
    return (
      <a href={href} className={`block ${base} ${className}`}>
        {children}
      </a>
    );
  }
  return <div className={`${base} ${className}`}>{children}</div>;
}

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "muted";
}) {
  const styles = {
    default: "bg-slate-700/50 text-slate-300",
    success: "bg-emerald-500/15 text-emerald-400",
    warning: "bg-amber-500/15 text-amber-400",
    muted: "bg-slate-800 text-slate-500",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
