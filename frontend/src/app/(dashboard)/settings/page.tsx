"use client";

import { motion } from "framer-motion";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1">{"Settings"}</h1>
        <p className="text-white/60">{"Manage your warehouse, MQTT broker, and account preferences."}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: "MQTT Broker", desc: "Configure connection to your HiveMQ or Mosquitto broker." },
          { title: "Shelf Thresholds", desc: "Set low-stock warning levels for each shelf zone." },
          { title: "Notifications", desc: "Manage alert channels: email, SMS, or webhook." },
          { title: "Account", desc: "Update your profile, password and access control." },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Settings className="w-5 h-5 text-white/60" />
            </div>
            <h3 className="font-semibold mb-1">{card.title}</h3>
            <p className="text-sm text-white/50">{card.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
