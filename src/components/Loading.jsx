export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center gap-3 text-neutral-400 py-10">
      <div className="h-5 w-5 rounded-full border-2 border-neutral-300 border-t-brand animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border border-neutral-200 rounded-2xl overflow-hidden bg-white animate-pulse">
          <div className="aspect-square bg-neutral-100" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-1/3 bg-neutral-100 rounded" />
            <div className="h-4 w-2/3 bg-neutral-100 rounded" />
            <div className="h-3 w-full bg-neutral-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonList({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border border-neutral-200 rounded-xl p-4 bg-white animate-pulse space-y-3">
          <div className="h-3 w-1/4 bg-neutral-100 rounded" />
          <div className="h-4 w-1/2 bg-neutral-100 rounded" />
          <div className="h-3 w-1/3 bg-neutral-100 rounded" />
        </div>
      ))}
    </div>
  );
}
