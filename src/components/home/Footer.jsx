import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/" className="text-lg font-bold tracking-tight text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            247Delivery<span className="text-brand">.</span>
          </Link>
          <p className="mt-1 text-sm text-neutral-600">Good things, delivered from your neighbourhood.</p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-neutral-700">
          <a href="#products" className="min-h-11 inline-flex items-center transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            Browse
          </a>
          <Link href="/orders" className="min-h-11 inline-flex items-center transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            Orders
          </Link>
          <Link href="/login" className="min-h-11 inline-flex items-center transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            Sign in
          </Link>
        </nav>
      </div>
      <div className="border-t border-neutral-100">
        <p className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-neutral-500 sm:px-6">
          Made with care in Malawi 🇲🇼
        </p>
      </div>
    </footer>
  );
}
