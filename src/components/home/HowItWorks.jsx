const STEPS = [
  { number: "01", icon: "🔎", title: "Choose", description: "Find something you love from a local vendor." },
  { number: "02", icon: "🧾", title: "Order", description: "Place your order and pick a payment method." },
  { number: "03", icon: "🛵", title: "Track delivery", description: "Follow your order as it makes its way to you." },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-semibold text-brand">Simple from start to finish</p>
          <h2 id="how-it-works-heading" className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            How it works
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {STEPS.map((step) => (
            <article key={step.number} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <span aria-hidden="true" className="text-3xl">{step.icon}</span>
                <span className="text-sm font-semibold text-orange-700">{step.number}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-neutral-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
