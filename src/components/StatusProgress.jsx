import { PROGRESS_STEPS } from "@/lib/constants";

export default function StatusProgress({ status }) {
  if (status === "cancelled") {
    return (
      <p className="text-sm font-medium text-red-600 bg-red-50 rounded-lg px-3 py-2">
        This order was cancelled.
      </p>
    );
  }

  const current = Math.max(
    0,
    PROGRESS_STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="flex items-start">
      {PROGRESS_STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div
                className={`absolute top-3 right-1/2 w-full h-0.5 ${
                  i <= current ? "bg-brand" : "bg-neutral-200"
                }`}
              />
            )}
            <div
              className={`relative z-[1] h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                done ? "bg-brand text-white" : "bg-neutral-200 text-neutral-500"
              }`}
            >
              {done ? "✓" : i + 1}
            </div>
            <span className={`mt-1 text-[11px] text-center ${done ? "text-black" : "text-neutral-400"}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
