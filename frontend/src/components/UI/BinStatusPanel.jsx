import { BIN_THRESHOLD, WASTE_CATEGORIES } from "../../constants";

function getLevelColor(count) {
  if (count >= BIN_THRESHOLD) return "bg-red-500";
  if (count >= BIN_THRESHOLD - 1) return "bg-yellow-500";
  return "bg-emerald-500";
}

export default function BinStatusPanel({ bins }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {WASTE_CATEGORIES.map((category) => {
        const count = bins[category.key] || 0;
        const percentage = Math.min(100, (count / BIN_THRESHOLD) * 100);
        return (
          <div key={category.key} className="rounded-xl border border-emerald-100 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">{category.label}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  count >= BIN_THRESHOLD ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {count >= BIN_THRESHOLD ? "FULL" : "ACTIVE"}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100">
              <div className={`h-2 rounded-full ${getLevelColor(count)}`} style={{ width: `${percentage}%` }} />
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {count}/{BIN_THRESHOLD} items
            </p>
          </div>
        );
      })}
    </div>
  );
}
