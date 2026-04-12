import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { classifyWaste, fetchBins, resetBins, updateBins } from "../api";
import { BIN_THRESHOLD, WASTE_CATEGORIES } from "../constants";
import QueueStrip from "../components/UI/QueueStrip";
import BinStatusPanel from "../components/UI/BinStatusPanel";
import DigitalTwinScene from "../components/Simulation/DigitalTwinScene";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeCategory(category) {
  const key = (category || "other").toLowerCase();
  return WASTE_CATEGORIES.find((c) => c.key === key)?.key || "other";
}

export default function Simulation() {
  const [queue, setQueue] = useState([]);
  const [running, setRunning] = useState(false);
  const [activeStage, setActiveStage] = useState("funnel");
  const [currentId, setCurrentId] = useState(null);
  const [bins, setBins] = useState({ paper: 0, metal: 0, plastic: 0, other: 0 });
  const [scanLabel, setScanLabel] = useState("");
  const [targetCategory, setTargetCategory] = useState("paper");

  const targetIndex = useMemo(
    () => WASTE_CATEGORIES.findIndex((item) => item.key === targetCategory),
    [targetCategory],
  );

  useEffect(() => {
    fetchBins()
      .then((data) => setBins(data.bins))
      .catch(() => undefined);
  }, []);

  const onUpload = (event) => {
    const files = Array.from(event.target.files || []);
    const items = files.map((file) => ({
      id: `${file.name}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
      status: "Pending",
    }));
    setQueue((prev) => [...prev, ...items]);
    event.target.value = "";
  };

  const setItemStatus = (id, status) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const onResetBins = async () => {
    try {
      const data = await resetBins();
      setBins(data.bins);
      toast.success("All bins reset to 0.");
    } catch (e) {
      toast.error("Reset failed. Check backend.");
    }
  };

  const processQueue = async () => {
    if (running || queue.length === 0) return;
    setRunning(true);

    for (const item of queue) {
      if (item.status === "Completed") continue;
      setCurrentId(item.id);
      setItemStatus(item.id, "Processing");

      setActiveStage("funnel");
      await wait(800);
      setActiveStage("screw");
      await wait(1400);
      setActiveStage("conveyor");
      await wait(1700);
      setActiveStage("camera");

      let classification = { category: "other", confidence: 0.5 };
      try {
        classification = await classifyWaste(item.file);
      } catch (error) {
        // Backend will still route updates via category normalization.
      }

      const category = normalizeCategory(classification.category);
      const confidence = Math.round((classification.confidence || 0) * 100);
      setScanLabel(`${category[0].toUpperCase()}${category.slice(1)} - ${confidence}%`);
      setTargetCategory(category);
      await wait(900);

      setActiveStage("drop");
      await wait(600);
      setActiveStage("done");
      await wait(500);

      const updated = await updateBins({ category });
      setBins(updated.bins);
      if (updated.alert?.category) {
        const c = updated.alert.category;
        toast.error(`${c[0].toUpperCase()}${c.slice(1)} bin is FULL.`);
        if (updated.alert.sent === false) {
          toast.error(`Email failed: ${updated.alert.error || "unknown error"}`);
        }
      } else if ((updated.bins[category] || 0) >= BIN_THRESHOLD) {
        toast.error(`${category[0].toUpperCase()}${category.slice(1)} bin is FULL.`);
      }

      setItemStatus(item.id, "Completed");
      setScanLabel("");
      setActiveStage("funnel");
    }
    setCurrentId(null);
    setRunning(false);
  };

  return (
    <section className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="rounded-xl border border-emerald-100 bg-white p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">3D Digital Twin Simulation</h2>
              <p className="text-sm text-slate-500">
                Funnel -&gt; Screw Separator -&gt; Conveyor -&gt; Camera -&gt; Rotating Bin
              </p>
            </div>
            <div className="flex gap-2">
              <label className="cursor-pointer rounded-md bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300">
                Upload Items
                <input multiple type="file" accept="image/*" className="hidden" onChange={onUpload} />
              </label>
              <button
                onClick={onResetBins}
                disabled={running}
                className="rounded-md bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Reset Bins
              </button>
              <button
                onClick={processQueue}
                disabled={running || queue.every((item) => item.status === "Completed")}
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {running ? "Processing..." : "Start Simulation"}
              </button>
            </div>
          </div>
          <DigitalTwinScene
            activeStage={activeStage}
            running={running}
            binTargetIndex={Math.max(targetIndex, 0)}
            scanLabel={scanLabel}
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Machine Status</h3>
            <p className="text-sm text-slate-600">Active stage: {activeStage}</p>
            <p className="text-sm text-slate-600">Current item: {currentId ? "In process" : "Idle"}</p>
          </div>
          <BinStatusPanel bins={bins} />
        </div>
      </div>
      <QueueStrip queue={queue} currentId={currentId} />
    </section>
  );
}
