"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Package, Server, AlertTriangle, Clock, Loader2, LineChart } from "lucide-react";

export default function DashboardOverview() {
  const [stats, setStats] = useState<any[]>([]);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const iconMap: Record<string, any> = {
    Package, Server, AlertTriangle, Clock
  };

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      setStats(data.stats || []);
      setActivityFeed(data.activityFeed || []);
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
          <h1 className="text-3xl font-bold tracking-tight mb-1">Overview</h1>
          <p className="text-white/60">Real-time pulse of your warehouse operations.</p>
        </div>
        <div className="text-sm text-white/40">Last updated: Just now</div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = iconMap[stat.icon] || Package;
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Main Chart Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 p-6 rounded-2xl bg-white/[0.02] border border-white/10 min-h-[400px] flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-lg tracking-tight">Stock Movement History</h3>
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-white/30 text-white/80">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>This Year</option>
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
            <h3 className="font-semibold text-lg tracking-tight">Live Activity Feed</h3>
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
