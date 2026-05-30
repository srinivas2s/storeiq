/* eslint-disable */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Box, Server, QrCode, LineChart, Bell, Settings, LogOut, PackageSearch } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const sidebarLinks = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Box },
  { href: "/stock-data", label: "Stock Data", icon: PackageSearch },
  { href: "/shelves", label: "Shelf Monitor", icon: Server },
  { href: "/qr-scanner", label: "QR Scanner", icon: QrCode },
  { href: "/analytics", label: "Analytics", icon: LineChart },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    // Basic logout handling
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-black text-white relative">
      <div className="absolute inset-0 bg-grid pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black,transparent_100%)]"></div>
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col h-screen sticky top-0 bg-black z-20">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link href="/" className="font-bold text-xl tracking-tight">{"StoreIQ"}</Link>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4 px-2">{"Menu"}</div>
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? "bg-white/10 text-white" 
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-white/10 space-y-1">
          <Link href="/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white transition-colors">
            <Settings className="w-4 h-4" /> Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 sticky top-0 bg-black/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-medium text-white/80 capitalize">
              {pathname.split("/").filter(Boolean).join(" / ") || "Dashboard"}
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            {/* MQTT Status Badge */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              MQTT Connected
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative text-white/60 hover:text-white transition-colors p-1"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-black"></span>
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-white/10 flex justify-between items-center">
                      <h3 className="font-semibold text-sm">{"Notifications"}</h3>
                      <button onClick={() => setShowNotifications(false)} className="text-xs text-white/40 hover:text-white">{"Close"}</button>
                    </div>
                    <div className="max-h-64 overflow-y-auto p-2">
                      <div className="p-3 text-sm text-white/60 text-center">
                        {"All caught up! No critical alerts."}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-white/20 to-white/5 border border-white/10 flex items-center justify-center text-sm font-medium">
              {"JD"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
