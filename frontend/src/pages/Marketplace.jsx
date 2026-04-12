import { useEffect, useState } from "react";
import ProductCard from "../components/Marketplace/ProductCard";
import { fetchMarketplaceItems } from "../api";

export default function Marketplace() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchMarketplaceItems()
      .then((data) => setProducts(data.items || []))
      .catch(() => setProducts([]));
  }, []);

  return (
    <section className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50 p-8 shadow-xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-100/20 to-transparent"></div>
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(16, 185, 129, 0.1) 2px, transparent 2px),
                             radial-gradient(circle at 75% 75%, rgba(16, 185, 129, 0.1) 2px, transparent 2px)`,
            backgroundSize: '60px 60px'
          }}></div>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold text-slate-800 mb-4">
            ✨ Artful Upcycling Marketplace
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
            Discover extraordinary artifacts born from waste. Each piece tells a story of transformation,
            where discarded materials become works of art that inspire and delight.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-medium">
              🎨 Handcrafted Art
            </span>
            <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
              🌱 Eco-Friendly
            </span>
            <span className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-medium">
              ♻️ Zero Waste
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((item) => <ProductCard key={item.title} item={item} />)}
      </div>
    </section>
  );
}
