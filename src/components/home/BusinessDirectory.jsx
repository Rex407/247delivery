export const BUSINESS_CATEGORIES = [
  { id: "restaurants", name: "Restaurants", icon: "🍽️", matches: ["food", "restaurant", "restaurants"] },
  { id: "order-anything", name: "Order anything", icon: "🛍️", matches: [] },
  { id: "butcheries", name: "Butcheries", icon: "🥩", matches: ["butchery", "butcher", "meat"] },
  { id: "gas", name: "Gas", icon: "🔥", matches: ["gas", "cooking gas"] },
  { id: "pharmacies", name: "Pharmacies", icon: "💊", matches: ["pharmacy", "pharmacies", "medicine"] },
  { id: "drinks-water", name: "Drinks & water", icon: "🥤", matches: ["drink", "drinks", "beverage", "water"] },
  { id: "groceries", name: "Groceries", icon: "🥬", matches: ["grocery", "groceries", "supermarket"] },
  { id: "city-to-city", name: "Local counter & city to city", icon: "📦", matches: ["parcel", "counter", "city to city", "courier"] },
  { id: "convenience", name: "Convenience store", icon: "🏪", matches: ["convenience", "convenience store"] },
  { id: "laundry", name: "Laundry services", icon: "🧺", matches: ["laundry", "dry cleaning", "dry-cleaning"] },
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
    const vendor = vendors.get(id) || { id, name, productCount: 0, popularityCount: 0 };
    vendor.productCount += 1;
    vendor.popularityCount += product.popularityCount || 0;
    vendors.set(id, vendor);
  }

  return [...vendors.values()].sort(
    (a, b) =>
      b.popularityCount - a.popularityCount ||
      b.productCount - a.productCount ||
      a.name.localeCompare(b.name)
  );
}

export default function BusinessDirectory({ products, loading, onSelectCategory, onSelectVendor }) {
  return (
    <section
      aria-labelledby="businesses-heading"
      className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16"
    >
      <div className="mb-5 max-w-2xl">
        <p className="text-sm font-semibold text-brand">Local favourites, all in one place</p>
        <h2 id="businesses-heading" className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
          Featured local businesses
        </h2>
        <p className="mt-2 text-sm leading-6 text-neutral-600">
          Browse services around you. Business names appear here as local vendors list their products.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BUSINESS_CATEGORIES.map((category) => {
          const vendors = getVendors(products, category.id);
          const visibleVendors = vendors.slice(0, 2);

          return (
            <article
              key={category.id}
              className="flex min-h-44 flex-col rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
            >
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="flex min-h-11 items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-2xl">
                  {category.icon}
                </span>
                <span className="font-semibold text-neutral-900">{category.name}</span>
              </button>

              <div className="mt-3 flex flex-1 flex-col border-t border-neutral-100 pt-3">
                {loading ? (
                  <p className="text-sm text-neutral-500">Finding local businesses…</p>
                ) : visibleVendors.length > 0 ? (
                  <>
                    <p className="mb-1 text-xs font-medium text-neutral-500">
                      {vendors.length} {vendors.length === 1 ? "local business" : "local businesses"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {visibleVendors.map((vendor) => (
                        <button
                          key={vendor.id}
                          type="button"
                          onClick={() => onSelectVendor(category.id, vendor.id)}
                          className="min-h-10 rounded-full border border-orange-200 bg-orange-50 px-3 text-left text-sm font-medium text-orange-900 transition hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                          {vendor.name}
                        </button>
                      ))}
                    </div>
                    {vendors.length > visibleVendors.length && (
                      <p className="mt-2 text-xs text-neutral-500">
                        +{vendors.length - visibleVendors.length} more
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-neutral-500">
                    {category.id === "order-anything"
                      ? "Explore products from all listed businesses."
                      : "More local businesses coming soon."}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
