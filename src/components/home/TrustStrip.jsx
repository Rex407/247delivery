const TRUST_POINTS = [
  { icon: "⚡", label: "Fast local delivery" },
  { icon: "💸", label: "Cash, Airtel Money & Mpamba" },
  { icon: "📍", label: "Track your order live" },
  { icon: "🤝", label: "Support local vendors" },
];

export default function TrustStrip() {
  return (
    <section aria-label="Delivery benefits" className="border-b border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 md:grid-cols-4 md:gap-5 md:py-6">
        {TRUST_POINTS.map((point) => (
          <div key={point.label} className="flex items-center gap-2.5 text-sm text-neutral-700">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-lg">
              {point.icon}
            </span>
            <span className="font-medium leading-snug">{point.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
