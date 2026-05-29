"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Package, Server, AlertTriangle, Clock, Loader2, LineChart, Thermometer, Droplets } from "lucide-react";

export default function DashboardOverview() {
  const [stats, setStats] = useState<any[]>([]);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [sensorAverages, setSensorAverages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Use a Map instead of bracket object notation to safely look up icons
  const iconMap = new Map<string, any>([
    ["Package", Package],
    ["Server", Server],
    ["AlertTriangle", AlertTriangle],
    ["Clock", Clock],
  ]);

  const fetchDashboardData = async () => {
    try {
      const [dashRes, avgRes] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/sensor-logs/averages"),
      ]);
      const dashData = await dashRes.json();
      const avgData = await avgRes.json();
      setStats(dashData.stats || []);
      setActivityFeed(dashData.activityFeed || []);
      setSensorAverages(Array.isArray(avgData) ? avgData : []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">{"Overview"}</h1>
          <p className="text-white/60">{"Real-time pulse of your warehouse operations."}</p>
        </div>
        <div className="text-sm text-white/40">{"Last updated: Just now"}</div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = iconMap.get(stat.icon) ?? Package;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-colors"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white/80" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${stat.positive ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                  {stat.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                </div>
              </div>
              <div className="text-2xl font-bold tracking-tight mb-1">{stat.value}</div>
              <div className="text-sm text-white/60 font-medium">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>
      )}

      {/* Environment Averages Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-2"
      >
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-semibold tracking-tight">{"Environment (24h Avg)"}</h3>
          <span className="text-xs text-white/40 px-2 py-0.5 rounded-full border border-white/10 bg-white/5">{"Last 24 hours"}</span>
        </div>

        {sensorAverages.length === 0 ? (
          <div className="glass-card p-6 text-center text-white/40 text-sm">
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : <>{"No sensor history yet. Waiting for ESP32 data..."}</>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sensorAverages.map((s, i) => (
              <motion.div
                key={s.shelf_id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                {/* Temperature Card */}
                <div className="glass-card p-5 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                      <Thermometer className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                      <div className="text-xs text-white/40">{s.shelf_id}</div>
                      <div className="text-xs font-semibold text-white/60">{"Avg Temperature"}</div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold tracking-tight">
                    {s.avg_temperature !== null ? `${s.avg_temperature}°C` : "—"}
                  </div>
                  <div className="text-xs text-white/30 mt-1">{s.sample_count} {"readings"}</div>
                </div>

                {/* Humidity Card */}
                <div className="glass-card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                      <Droplets className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-xs text-white/40">{s.shelf_id}</div>
                      <div className="text-xs font-semibold text-white/60">{"Avg Humidity"}</div>
                    </div>
                  </div>
                  <div className="text-3xl font-bold tracking-tight">
                    {s.avg_humidity !== null ? `${s.avg_humidity}%` : "—"}
                  </div>
                  <div className="text-xs text-white/30 mt-1">{s.sample_count} {"readings"}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Main Chart Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 p-6 rounded-2xl bg-white/[0.02] border border-white/10 min-h-[400px] flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg tracking-tight">{"Stock Movement History"}</h3>
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-white/30 text-white/80">
              <option>{"Last 7 Days"}</option>
              <option>{"Last 30 Days"}</option>
              <option>{"This Year"}</option>
            </select>
          </div>
          <div className="flex-1 flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
            {/* Placeholder for Recharts/Chart.js */}
            <div className="text-white/40 text-sm flex items-center gap-2">
              <LineChart className="w-4 h-4" /> Line Chart Visualization
            </div>
          </div>
        </motion.div>

        {/* Recent Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg tracking-tight">{"Live Activity Feed"}</h3>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 text-white/40 animate-spin" />
              </div>
            ) : activityFeed.map((feed, i) => (
              <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div className="mt-1">
                  {feed.type === 'alert' ? <AlertTriangle className="w-4 h-4 text-yellow-500" /> 
                   : feed.type === 'add' ? <Package className="w-4 h-4 text-green-400" />
                   : feed.type === 'remove' ? <Package className="w-4 h-4 text-red-400" />
                   : <Server className="w-4 h-4 text-blue-400" />}
                </div>
                <div>
                  <div className="text-sm font-medium">{feed.action}</div>
                  <div className="text-xs text-white/60 mt-0.5">{feed.detail}</div>
                  <div className="text-[10px] text-white/40 mt-1 uppercase tracking-wider">
                    {new Date(feed.created_at).toLocaleString()} {feed.user_email && `• ${feed.user_email}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
