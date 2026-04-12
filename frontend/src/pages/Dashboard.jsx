import { useEffect, useMemo, useState } from "react";
import { fetchBins } from "../api";
import { BIN_THRESHOLD, WASTE_CATEGORIES } from "../constants";

export default function Dashboard() {
  const [bins, setBins] = useState({ paper: 0, metal: 0, plastic: 0, other: 0 });

  useEffect(() => {
    fetchBins().then((data) => setBins(data.bins)).catch(() => undefined);
  }, []);

  const total = useMemo(() => Object.values(bins).reduce((sum, item) => sum + item, 0), [bins]);

  const levelClass = (count) => {
    if (count >= BIN_THRESHOLD) return "bg-red-500";
    if (count >= BIN_THRESHOLD - 1) return "bg-yellow-500";
    return "bg-emerald-500";
  };

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-emerald-100 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-800">Operational Dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">Total waste processed: {total} items</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {WASTE_CATEGORIES.map((category) => {
          const count = bins[category.key] || 0;
          const percent = Math.min(100, (count / BIN_THRESHOLD) * 100);
          return (
            <div key={category.key} className="rounded-xl border border-emerald-100 bg-white p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold">{category.label}</h3>
                <span className="text-sm text-slate-500">
                  {count}/{BIN_THRESHOLD}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100">
                <div className={`h-3 rounded-full ${levelClass(count)}`} style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
