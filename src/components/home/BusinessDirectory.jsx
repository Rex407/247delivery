export const BUSINESS_CATEGORIES = [
  { id: "restaurants", name: "Restaurants", icon: "🍲", matches: ["food", "restaurant", "restaurants"] },
  { id: "order-anything", name: "Order anything", icon: "🛵", matches: [] },
  { id: "butcheries", name: "Butcheries", icon: "🥩", matches: ["butchery", "butcher", "meat"] },
  { id: "gas", name: "Gas", icon: "🧯", matches: ["gas", "cooking gas"] },
  { id: "pharmacies", name: "Pharmacies", icon: "💊", matches: ["pharmacy", "pharmacies", "medicine"] },
  { id: "drinks-water", name: "Drinks & water", icon: "🥤", matches: ["drink", "drinks", "beverage", "water"] },
  { id: "groceries", name: "Groceries", icon: "🥬", matches: ["grocery", "groceries", "supermarket"] },
  { id: "city-to-city", name: "Local courier & city to city", icon: "📦", matches: ["parcel", "counter", "city to city", "courier"] },
  { id: "convenience", name: "Convenience store", icon: "🏪", matches: ["convenience", "convenience store"] },
  { id: "laundry", name: "Laundry service", icon: "🧺", matches: ["laundry", "dry cleaning", "dry-cleaning"] },
];

export function productMatchesBusinessCategory(product, categoryId) {
  if (categoryId === "all" || categoryId === "order-anything") return true;
  const category = BUSINESS_CATEGORIES.find((item) => item.id === categoryId);
  if (!category) return true;

  const productCategory = (product.category || "").trim().toLowerCase();
  return category.matches.some(
    (match) => productCategory === match || productCategory.includes(match)
  );
}

function getVendors(products, categoryId) {
  const matchingProducts = products.filter((product) =>
    productMatchesBusinessCategory(product, categoryId)
  );
  const vendors = new Map();

  for (const product of matchingProducts) {
    const name = product.vendor?.name;
    if (!name) continue;

    const id = product.vendorId || product.vendor?.id || name;
    const vendor = vendors.get(id) || { id, name, popularityCount: 0 };
    vendor.popularityCount += product.popularityCount || 0;
    vendors.set(id, vendor);
  }

  return [...vendors.values()].sort(
    (a, b) =>
      b.popularityCount - a.popularityCount ||
      a.name.localeCompare(b.name)
  );
}

function PartnerCard({ title, icon, vendors, loading, onSelectVendor }) {
  return (
    <article className="flex min-h-[58px] items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-2 shadow-sm">
      <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xs font-semibold text-neutral-800">{title}</h3>
        {loading ? (
          <p className="mt-0.5 text-[10px] text-neutral-500">Loading partners…</p>
        ) : vendors.length > 0 ? (
          <div className="mt-0.5 flex flex-wrap gap-x-2">
            {vendors.slice(0, 3).map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                onClick={() => onSelectVendor(vendor.id)}
                className="text-left text-[10px] text-neutral-600 underline decoration-neutral-300 underline-offset-2 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {vendor.name}
              </button>
            ))}
            {vendors.length > 3 && (
              <span className="text-[10px] text-neutral-500">+{vendors.length - 3} more</span>
            )}
          </div>
        ) : (
          <p className="mt-0.5 text-[10px] text-neutral-500">Register your business to be featured</p>
        )}
      </div>
    </article>
  );
}

export default function BusinessDirectory({
  products,
  loading,
  onSelectCategory,
  onSelectVendor,
}) {
  const transporters = getVendors(products, "city-to-city");
  const stores = getVendors(products, "all");

  return (
    <section aria-label="Browse local businesses" className="bg-[#f3f3f3] px-4 pb-8">
      <div className="mx-auto max-w-3xl">
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {BUSINESS_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border border-neutral-100 bg-white px-1.5 py-2 text-center shadow-[0_3px_10px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-50 text-xl">
                {category.icon}
              </span>
              <span className="text-[9px] font-semibold leading-tight text-brand sm:text-[10px]">
                {category.name}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6">
          <h2 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
            Partner with #247Delivery
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <PartnerCard
              title="Transporters"
              icon="🚚"
              vendors={transporters}
              loading={loading}
              onSelectVendor={onSelectVendor}
            />
            <PartnerCard
              title="Restaurants & stores"
              icon="🏬"
              vendors={stores}
              loading={loading}
              onSelectVendor={onSelectVendor}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
