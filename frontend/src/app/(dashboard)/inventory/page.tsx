/* eslint-disable */
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Filter, MoreVertical, QrCode, X, Download, Printer, Trash2 } from "lucide-react";

// ─── QR Code SVG Generator (no external library needed) ───────────────────────
function generateQRDataURL(text: string, forPrint = false): string {
  // We'll use a public API for QR code generation
  // For printing, we want white background and black QR to save ink and print correctly.
  const bgcolor = forPrint ? "255,255,255" : "18,18,18";
  const color = forPrint ? "0,0,0" : "255,255,255";
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}&bgcolor=${bgcolor}&color=${color}&format=png`;
}

// ─── Add Item Modal ────────────────────────────────────────────────────────────
function AddItemModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ id: "", status: "ACTIVE" });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate save (no backend endpoint for adding manually yet)
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSuccess(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold">{"Add New Item"}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="text-green-400 text-4xl mb-3">✓</div>
            <p className="text-white/60 text-sm">{"Item added successfully!"}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-white/60 mb-1.5">{"Shelf / Item ID"}</label>
              <input
                type="text"
                required
                placeholder="e.g. Shelf 3"
                value={form.id}
                onChange={e => setForm(f => ({ ...f, id: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1.5">{"Initial Status"}</label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-white/30"
              >
                <option value="ACTIVE">{"ACTIVE"}</option>
                <option value="EXPIRING">{"EXPIRING"}</option>
                <option value="EMPTY">{"EMPTY"}</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm hover:bg-white/10 transition-colors"
              >
                {"Cancel"}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-2.5 bg-white text-black rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                {saving ? "Saving..." : "Add Item"}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}

// ─── QR Code Modal ─────────────────────────────────────────────────────────────
function QRModal({ item, onClose }: { item: any; onClose: () => void }) {
  const qrUrl = generateQRDataURL(`StoreIQ|${item.id}|Status:${item.status}|Temp:${item.temperature}C`);

  const handlePrint = () => {
    const printText = `StoreIQ|${item.id}|Status:${item.status}|Temp:${item.temperature}C`;
    const printQrUrl = generateQRDataURL(printText, true);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const doc = printWindow.document;
    doc.open();
    doc.write("<!DOCTYPE html><html><head><meta charset='utf-8'></head><body></body></html>");
    doc.close();

    const style = doc.createElement("style");
    style.textContent = `
      body {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        font-family: monospace;
        background-color: #ffffff !important;
        color: #000000 !important;
        margin: 0;
        padding: 20px;
        text-align: center;
      }
      .container {
        border: 2px dashed #000000;
        padding: 30px;
        border-radius: 12px;
        background-color: #ffffff;
        display: inline-block;
      }
      h2 {
        margin: 0 0 15px 0;
        font-size: 20px;
        letter-spacing: 1px;
      }
      img {
        width: 200px;
        height: 200px;
        display: block;
        margin: 0 auto 15px auto;
      }
      p {
        margin: 5px 0 0 0;
        font-size: 13px;
        font-weight: bold;
        color: #000000;
      }
    `;
    doc.head.appendChild(style);

    const container = doc.createElement("div");
    container.className = "container";

    const h2 = doc.createElement("h2");
    h2.textContent = `${item.id} — QR Code`;
    container.appendChild(h2);

    const img = doc.createElement("img");
    img.src = printQrUrl;
    img.onload = () => {
      printWindow.print();
      printWindow.close();
    };
    container.appendChild(img);

    const p = doc.createElement("p");
    p.textContent = `Status: ${item.status} | Temp: ${item.temperature}°C | Humidity: ${item.humidity}%`;
    container.appendChild(p);

    doc.body.appendChild(container);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold">{"QR Code — "}{item.id}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="p-3 bg-white rounded-xl">
            <img src={qrUrl} alt="QR Code" width={180} height={180} />
          </div>
          <div className="text-center text-xs text-white/50 space-y-1">
            <p className="font-mono font-bold text-white">{item.id}</p>
            <p>{"Status: "}{item.status} | {item.temperature}°C / {item.humidity}%</p>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 w-full justify-center px-4 py-2.5 bg-white text-black rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors"
          >
            <Printer className="w-4 h-4" /> Print QR Code
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── More Options Dropdown ─────────────────────────────────────────────────────
function MoreOptionsDropdown({ item, onClose }: { item: any; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -5 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -5 }}
      className="absolute right-0 top-8 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-30 w-40 py-1 overflow-hidden"
    >
      <button
        onClick={() => { alert(`Edit ${item.id} — connect to backend to implement!`); onClose(); }}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
      >
        {"Edit Details"}
      </button>
      <button
        onClick={() => { if(confirm(`Delete ${item.id}?`)) onClose(); }}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" /> Delete
      </button>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function InventoryPage() {
  const [search, setSearch] = useState("");
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQR, setShowQR] = useState<any>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/shelves");
      const data = await res.json();
      setInventory(data);
    } catch (error) {
      console.error("Error fetching inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
    const interval = setInterval(fetchInventory, 5000);
    return () => clearInterval(interval);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handler = () => { setOpenMenu(null); setShowFilterMenu(false); };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, []);

  const filteredInventory = inventory.filter(item => {
    const matchSearch = item.id.toLowerCase().includes(search.toLowerCase()) ||
      (item.status || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filterStatus === "ALL" || item.status === filterStatus;
    return matchSearch && matchFilter;
  });

  const exportCSV = () => {
    const headers = ["Shelf ID", "Status", "Temperature (°C)", "Humidity (%)", "Water Leak", "Flame Alert", "Last Ping"];
    const rows = filteredInventory.map(item => [
      item.id,
      item.status,
      item.temperature,
      item.humidity,
      item.water_leak ? "YES" : "No",
      item.flame_alert ? "YES" : "No",
      new Date(item.last_ping).toLocaleString()
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fuisionx-inventory-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statuses = ["ALL", "ACTIVE", "EXPIRING", "EMPTY"];

  return (
    <>
      <AnimatePresence>
        {showAddModal && <AddItemModal onClose={() => setShowAddModal(false)} />}
        {showQR && <QRModal item={showQR} onClose={() => setShowQR(null)} />}
      </AnimatePresence>

      <div className="space-y-6 flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{"Inventory Management"}</h1>
            <p className="text-white/60 text-sm mt-1">{"Manage stock, assign shelves, and generate QR codes."}</p>
          </div>
          <div className="flex gap-3">
            {/* Export CSV */}
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            {/* Filter */}
            <div className="relative" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <Filter className="w-4 h-4" />
                {filterStatus === "ALL" ? "Filter" : filterStatus}
              </button>
              <AnimatePresence>
                {showFilterMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute right-0 mt-2 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-30 w-36 py-1 overflow-hidden"
                  >
                    {statuses.map(s => (
                      <button
                        key={s}
                        onClick={() => { setFilterStatus(s); setShowFilterMenu(false); }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${filterStatus === s ? "text-white bg-white/10" : "text-white/60 hover:text-white hover:bg-white/5"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Add Product */}
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-white/90 transition-colors"
            >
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
                placeholder="Search by ID or status..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-white/5 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-medium text-white/60">{"Shelf ID"}</th>
                  <th className="px-6 py-4 font-medium text-white/60">{"Status"}</th>
                  <th className="px-6 py-4 font-medium text-white/60">{"Temp & Humidity"}</th>
                  <th className="px-6 py-4 font-medium text-white/60">{"Water Leak"}</th>
                  <th className="px-6 py-4 font-medium text-white/60">{"Flame Alert"}</th>
                  <th className="px-6 py-4 font-medium text-white/60">{"Last Ping"}</th>
                  <th className="px-6 py-4 font-medium text-white/60 text-right">{"Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading && inventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-white/40">{"Loading data..."}</td>
                  </tr>
                ) : filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-white/40">{"No results found."}</td>
                  </tr>
                ) : filteredInventory.map((item, i) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-xs font-bold">{item.id}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        item.status === 'ACTIVE'   ? 'bg-green-500/10 text-green-400' :
                        item.status === 'EXPIRING' ? 'bg-yellow-500/10 text-yellow-400' :
                        item.status === 'EMPTY'    ? 'bg-red-500/10 text-red-400' :
                        'bg-zinc-500/10 text-zinc-400'
                      }`}>
                        {item.status === 'ACTIVE'   ? '🟢 Active — Pick Now' :
                         item.status === 'EXPIRING' ? '🟡 Expiring — Shift ASAP' :
                         item.status === 'EMPTY'    ? '🔴 Do Not Pick' :
                         item.status || 'UNKNOWN'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-white/80">{item.temperature}°C / {item.humidity}%</td>
                    <td className="px-6 py-4">
                      <span className={item.water_leak ? "text-red-400 font-bold" : "text-green-400"}>{item.water_leak ? 'DETECTED' : 'Safe'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={item.flame_alert ? "text-red-400 font-bold animate-pulse" : "text-green-400"}>{item.flame_alert ? 'DETECTED' : 'Safe'}</span>
                    </td>
                    <td className="px-6 py-4 text-white/60 text-xs">{new Date(item.last_ping).toLocaleTimeString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 text-white/40" onClick={e => e.stopPropagation()}>
                        {/* QR Code */}
                        <button
                          onClick={() => setShowQR(item)}
                          className="hover:text-white transition-colors p-1 rounded hover:bg-white/10"
                          title="Show QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        {/* More Options */}
                        <div className="relative">
                          <button
                            onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}
                            className="hover:text-white transition-colors p-1 rounded hover:bg-white/10"
                            title="More Options"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          <AnimatePresence>
                            {openMenu === item.id && (
                              <MoreOptionsDropdown item={item} onClose={() => setOpenMenu(null)} />
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-white/60">
            <div>{"Showing "}{filteredInventory.length}{" of "}{inventory.length}{" items"}</div>
            {filterStatus !== "ALL" && (
              <button onClick={() => setFilterStatus("ALL")} className="text-xs text-white/40 hover:text-white transition-colors">
                {"Clear filter ×"}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
