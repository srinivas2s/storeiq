"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Filter, MoreVertical, QrCode } from "lucide-react";

export default function InventoryPage() {
  const [search, setSearch] = useState("");

  const inventory = [
    { id: "PRD-001", name: "ESP32 DevKit V1", category: "Microcontrollers", stock: 145, shelf: "A-12", status: "In Stock" },
    { id: "PRD-002", name: "DHT11 Sensor", category: "Sensors", stock: 8, shelf: "B-04", status: "Low Stock" },
    { id: "PRD-003", name: "Servo Motor SG90", category: "Actuators", stock: 56, shelf: "C-01", status: "In Stock" },
    { id: "PRD-004", name: "OLED Display 0.96", category: "Displays", stock: 0, shelf: "A-05", status: "Out of Stock" },
  ];

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-white/60 text-sm mt-1">Manage stock, assign shelves, and generate QR codes.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-white/90 transition-colors">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white/[0.02] border border-white/10 rounded-2xl flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/10 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              type="text" 
              placeholder="Search by ID, name, or shelf..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-white/30"
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/5 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-medium text-white/60">Product ID</th>
                <th className="px-6 py-4 font-medium text-white/60">Name</th>
                <th className="px-6 py-4 font-medium text-white/60">Category</th>
                <th className="px-6 py-4 font-medium text-white/60">Stock Level</th>
                <th className="px-6 py-4 font-medium text-white/60">Shelf</th>
                <th className="px-6 py-4 font-medium text-white/60">Status</th>
                <th className="px-6 py-4 font-medium text-white/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {inventory.map((item, i) => (
                <motion.tr 
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4 font-mono text-xs">{item.id}</td>
                  <td className="px-6 py-4 font-medium">{item.name}</td>
                  <td className="px-6 py-4 text-white/60">{item.category}</td>
                  <td className="px-6 py-4">{item.stock}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-md font-mono text-xs">
                      {item.shelf}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      item.status === 'In Stock' ? 'bg-green-500/10 text-green-400' :
                      item.status === 'Low Stock' ? 'bg-yellow-500/10 text-yellow-400' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 text-white/40">
                      <button className="hover:text-white transition-colors p-1" title="Print QR Code"><QrCode className="w-4 h-4" /></button>
                      <button className="hover:text-white transition-colors p-1" title="More Options"><MoreVertical className="w-4 h-4" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-white/60">
          <div>Showing 1-4 of 1,245 items</div>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-white/10 rounded hover:bg-white/5 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 border border-white/10 rounded hover:bg-white/5 bg-white/5 text-white">1</button>
            <button className="px-3 py-1 border border-white/10 rounded hover:bg-white/5">2</button>
            <button className="px-3 py-1 border border-white/10 rounded hover:bg-white/5">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
