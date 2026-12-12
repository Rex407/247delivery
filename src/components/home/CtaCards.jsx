import Link from "next/link";

const OPPORTUNITIES = [
  {
    icon: "🏪",
    eyebrow: "For local businesses",
    title: "Sell with us",
    description: "Bring your products to more people in your community.",
    action: "Become a vendor",
  },
  {
    icon: "🛵",
    eyebrow: "For people on the move",
    title: "Deliver with us",
    description: "Help local orders find their way home, one delivery at a time.",
    action: "Become a rider",
  },
];

export default function CtaCards() {
  return (
    <section aria-labelledby="join-heading" className="bg-neutral-50 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 max-w-xl">
          <p className="text-sm font-semibold text-brand">A place for everyone</p>
          <h2 id="join-heading" className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Grow with your community
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {OPPORTUNITIES.map((opportunity) => (
            <article key={opportunity.title} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-2xl">
                {opportunity.icon}
              </span>
              <p className="mt-5 text-sm font-semibold text-orange-700">{opportunity.eyebrow}</p>
              <h3 className="mt-1 text-xl font-bold text-neutral-900">{opportunity.title}</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-neutral-600">{opportunity.description}</p>
              <Link
                href="/register"
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-brand px-5 font-semibold text-white transition hover:bg-orange-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                {opportunity.action}
                <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
