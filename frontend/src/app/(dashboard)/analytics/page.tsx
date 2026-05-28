"use client";

import { motion } from "framer-motion";
import { LineChart } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1">{"Analytics"}</h1>
        <p className="text-white/60">{"Deep-dive into stock movement trends and warehouse performance metrics."}</p>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[400px] p-8 rounded-2xl bg-white/[0.02] border border-dashed border-white/20"
      >
        <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
          <LineChart className="w-10 h-10 text-white/40" />
        </div>
        <h2 className="text-xl font-semibold mb-2">{"Analytics Dashboard"}</h2>
        <p className="text-white/40 text-sm text-center max-w-sm">
          {"Advanced charts and reporting powered by real-time warehouse data. Coming soon."}
        </p>
      </motion.div>
    </div>
  );
}
