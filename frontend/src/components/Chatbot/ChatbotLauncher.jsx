import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { askAssistant } from "../../api";

export default function ChatbotLauncher() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("plastic");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!query.trim() || loading) return;
    const userMsg = { role: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setQuery("");
    try {
      const data = await askAssistant({ query, category });
      setMessages((prev) => [...prev, { role: "assistant", text: data.response }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Assistant unavailable. Please check backend setup." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-30 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700"
      >
        AI Assistant
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end justify-end bg-black/30 p-6"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="flex h-[540px] w-[380px] flex-col rounded-xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b px-4 py-3">
                <h3 className="font-semibold text-emerald-800">EcoBin Assistant</h3>
                <button onClick={() => setOpen(false)} className="text-slate-500">
                  Close
                </button>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {messages.map((msg, index) => (
                  <div
                    key={`${msg.role}-${index}`}
                    className={`rounded-lg px-3 py-2 text-sm ${
                      msg.role === "user" ? "ml-8 bg-emerald-100" : "mr-8 bg-slate-100"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t p-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded border border-slate-200 p-2 text-sm"
                >
                  <option value="paper">Paper</option>
                  <option value="metal">Metal</option>
                  <option value="plastic">Plastic</option>
                  <option value="other">Other</option>
                </select>
                <div className="flex gap-2">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask recycling or reuse ideas..."
                    className="flex-1 rounded border border-slate-200 px-3 py-2 text-sm"
                  />
                  <button
                    onClick={sendMessage}
                    className="rounded bg-emerald-600 px-3 py-2 text-sm font-medium text-white"
                  >
                    Send
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
