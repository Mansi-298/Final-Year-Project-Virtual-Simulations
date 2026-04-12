export default function QueueStrip({ queue, currentId }) {
  return (
    <div className="rounded-xl border border-emerald-100 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Upload Queue</h3>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {queue.map((item) => (
          <div
            key={item.id}
            className={`min-w-32 rounded-lg border p-2 transition ${
              currentId === item.id
                ? "border-emerald-500 bg-emerald-50"
                : "border-slate-200 bg-white"
            }`}
          >
            <img
              src={item.preview}
              alt={item.file.name}
              className="h-20 w-full rounded object-cover"
            />
            <p className="mt-2 truncate text-xs font-medium">{item.file.name}</p>
            <span className="text-[11px] uppercase tracking-wide text-slate-500">
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
