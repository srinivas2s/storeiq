"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BarChart3, Box, Zap } from "lucide-react";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black relative">
      <div className="absolute inset-0 bg-grid pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-bold text-xl tracking-tight">{"StoreIQ."}</div>
          <div className="flex gap-4">
            <Link href="/login" className="px-4 py-2 text-sm font-medium hover:text-white/80 transition-colors">
              {"Log in"}
            </Link>
            <Link href="/dashboard" className="px-4 py-2 text-sm font-medium bg-white text-black rounded-full hover:bg-white/90 transition-colors">
              {"Dashboard"}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="max-w-3xl flex flex-col items-center gap-8"
          >
            <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-sm">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              {"Live MQTT Sync Active"}
            </motion.div>
            
            <motion.h1 variants={fadeIn} className="text-5xl md:text-7xl font-bold tracking-tighter leading-tight">
              {"Warehouse Intelligence, "} <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">
                {"Perfected."}
              </span>
            </motion.h1>
            
            <motion.p variants={fadeIn} className="text-lg text-white/60 max-w-xl leading-relaxed">
              {"Enterprise-grade inventory management powered by real-time IoT, smart shelves, and predictive analytics. The future of logistics is here."}
            </motion.p>
            
            <motion.div variants={fadeIn} className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-full font-medium hover:bg-white/90 transition-all hover:scale-105">
                {"Explore Dashboard "} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#features" className="inline-flex items-center justify-center px-6 py-3 border border-white/20 rounded-full font-medium hover:bg-white/10 transition-colors">
                {"View Features"}
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 border-y border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { label: "Real-time Latency", value: "< 50ms" },
            { label: "Active Shelves Monitored", value: "10,000+" },
            { label: "Uptime SLA", value: "99.99%" },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-6"
            >
              <div className="text-4xl font-bold mb-2">{stat.value}</div>
              <div className="text-sm text-white/60 uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-4 tracking-tight">{"Precision at every level."}</h2>
            <p className="text-white/60 max-w-xl">{"A completely re-engineered approach to warehouse management, designed for maximum efficiency and zero stockouts."}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap className="w-6 h-6 mb-4 text-white" />,
                title: "IoT Smart Shelves",
                description: "ESP32-powered shelves with instant LED indicators and servo-controlled automated locking mechanisms."
              },
              {
                icon: <Box className="w-6 h-6 mb-4 text-white" />,
                title: "Real-Time Tracking",
                description: "Sub-millisecond inventory updates via HiveMQ MQTT ensures your dashboard is never out of sync."
              },
              {
                icon: <BarChart3 className="w-6 h-6 mb-4 text-white" />,
                title: "Predictive Analytics",
                description: "Advanced forecasting models predict low stock and expiry risks before they impact your supply chain."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8"
              >
                {feature.icon}
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 border-t border-white/10 text-center text-sm text-white/40">
        <p>&copy; {new Date().getFullYear()} StoreIQ. All rights reserved.</p>
      </footer>
    </div>
  );
}
