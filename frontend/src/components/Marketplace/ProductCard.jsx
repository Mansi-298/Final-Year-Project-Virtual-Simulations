export default function ProductCard({ item }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50 shadow-lg transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute bottom-4 left-4 right-4 text-white transform translate-y-4 transition-transform duration-300 group-hover:translate-y-0">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{item.price}</span>
            <span className="bg-emerald-500 px-3 py-1 rounded-full text-sm font-medium">
              {item.category}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-emerald-700 transition-colors">
            {item.title}
          </h3>
          <p className="text-slate-600 leading-relaxed italic">
            "{item.description}"
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-emerald-100">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-500">Materials:</span>
            <span className="text-sm text-slate-700">{item.materials}</span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-500">Artisan:</span>
            <span className="text-sm text-emerald-600 font-medium">{item.artisan}</span>
          </div>

          <div className="bg-emerald-50 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-emerald-700">🌱 Eco Impact:</span>
              <span className="text-sm text-emerald-600">{item.eco_impact}</span>
            </div>
          </div>
        </div>

        <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 transform hover:scale-105 active:scale-95">
          View Details
        </button>
      </div>
    </article>
  );
}
