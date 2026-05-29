"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Unlock, Zap, Activity, Loader2 } from "lucide-react";

export default function ShelvesPage() {
  const [shelves, setShelves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShelves = async () => {
    try {
      const res = await fetch('/api/shelves');
      const data = await res.json();
      setShelves(data);
    } catch (error) {
      console.error("Error fetching shelves:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShelves();
    const interval = setInterval(fetchShelves, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleLock = async (id: string) => {
    try {
      await fetch(`/api/shelves/${id}/toggle-lock`, { method: 'POST' });
      fetchShelves();
    } catch (error) {
      console.error("Error toggling lock:", error);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">{"Smart Shelf Monitor"}</h1>
          <p className="text-white/60">{"Live telemetry from ESP32-powered IoT shelves."}</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-sm text-white/60">
            <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span> {"Active — Pick Stock"}
          </div>
          <div className="flex items-center gap-2 text-sm text-white/60">
            <span className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"></span> {"Expiring — Shift ASAP"}
          </div>
          <div className="flex items-center gap-2 text-sm text-white/60">
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span> {"Empty — Do Not Pick"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading && shelves.length === 0 ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
          </div>
        ) : shelves.map((shelf, i) => (
          <motion.div
            key={shelf.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="p-5 glass-card group"
          >
            {/* LED Indicator Background Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-20 transition-colors ${
              shelf.status === 'ACTIVE' ? 'bg-green-500' :
              shelf.status === 'EXPIRING' ? 'bg-yellow-500' : 'bg-red-500'
            }`} />

            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xl font-bold font-mono tracking-tight z-10">{shelf.id}</div>
                {/* Status Badge */}
                <span className={`inline-block mt-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                  shelf.status === 'ACTIVE'   ? 'bg-green-500/15 text-green-400 border border-green-500/30' :
                  shelf.status === 'EXPIRING' ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30' :
                  'bg-red-500/15 text-red-400 border border-red-500/30'
                }`}>
                  {shelf.status === 'ACTIVE'   ? '🟢 Pick Stock' :
                   shelf.status === 'EXPIRING' ? '🟡 Shift ASAP' :
                   '🔴 Do Not Pick'}
                </span>
              </div>
              <button 
                onClick={() => toggleLock(shelf.id)}
                className={`z-10 p-2 rounded-full border ${
                shelf.locked ? 'bg-white/5 border-white/10 text-white/40 hover:text-white' : 'bg-red-500/20 border-red-500/50 text-red-400'
              } transition-colors`} title={shelf.locked ? "Unlock Servo" : "Lock Servo"}>
                {shelf.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-4 z-10 relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-xs text-white/40 mb-1">{"Temperature"}</div>
                  <div className="text-lg font-bold">{shelf.temperature}°C</div>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-xs text-white/40 mb-1">{"Humidity"}</div>
                  <div className="text-lg font-bold">{shelf.humidity}%</div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${shelf.water_leak ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                    {shelf.water_leak ? '💧 Water Detected' : 'No Water'}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${shelf.flame_alert ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-green-500/20 text-green-400'}`}>
                    {shelf.flame_alert ? '🔥 FIRE ALERT' : 'No Flame'}
                  </span>
                </div>
                <div className="text-[10px] text-white/40 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> {new Date(shelf.last_ping).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
