import Link from "next/link";

export default function SubscriptionBanner() {
  return (
    <div className="border-b border-amber-500/20 bg-amber-950/30 px-6 py-2.5 text-center text-sm text-amber-200">
      <strong>Subscription inactive.</strong>{" "}
      <Link href="/dashboard/billing" className="font-medium underline hover:text-amber-100">
        Subscribe to access admin features.
      </Link>
    </div>
  );
}
