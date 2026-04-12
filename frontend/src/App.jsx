import { Link, Route, Routes, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Dashboard from "./pages/Dashboard";
import Simulation from "./pages/Simulation";
import Marketplace from "./pages/Marketplace";
import ChatbotLauncher from "./components/Chatbot/ChatbotLauncher";

const navItems = [
  { label: "Simulation", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Marketplace", to: "/marketplace" },
];

function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-100 text-slate-800">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,0.15),transparent_30%),radial-gradient(circle_at_80%_30%,rgba(52,211,153,0.15),transparent_28%)]" />
      <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold text-emerald-800">
              EcoBin - Smart AI Waste Management System
            </h1>
            <p className="text-xs text-slate-500">
              Industrial digital twin for intelligent segregation
            </p>
          </div>
          <nav className="flex gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-slate-600 hover:bg-emerald-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-[1600px] px-6 py-6"
      >
        <Routes>
          <Route path="/" element={<Simulation />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/marketplace" element={<Marketplace />} />
        </Routes>
      </motion.main>

      <ChatbotLauncher />
    </div>
  );
}

export default App;
