import Link from "next/link";

export function EmptyState({ title, text, href, cta }) {
  return (
    <div className="border border-dashed border-neutral-300 rounded-2xl p-10 text-center bg-white">
      <p className="font-semibold">{title}</p>
      {text && <p className="text-sm text-neutral-500 mt-1">{text}</p>}
      {href && (
        <Link
          href={href}
          className="inline-block mt-4 bg-black text-white text-sm px-5 py-2 rounded-full hover:bg-neutral-800"
        >
          {cta}
        </Link>
      )}
    </div>
  );
}

// kind: "error" | "success"
export function Notice({ kind = "error", children, onClose }) {
  if (!children) return null;
  const style =
    kind === "success"
      ? "bg-green-50 text-green-800 border-green-200"
      : "bg-red-50 text-red-800 border-red-200";
  return (
    <div className={`border rounded-lg px-4 py-3 text-sm flex items-start justify-between gap-3 ${style}`}>
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} className="font-bold leading-none" aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

export function StatCard({ label, value, sub }) {
  return (
    <div className="border border-neutral-200 rounded-xl p-4 bg-white">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-neutral-500">{label}</p>
      {sub && <p className="text-xs text-neutral-400 mt-1">{sub}</p>}
    </div>
  );
}
