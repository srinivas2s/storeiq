/* eslint-disable */
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, X, Edit2, Trash2, Package, Search,
  ChevronDown, Save, Loader2, AlertCircle, CheckCircle2,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface StockItem {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  sku: string | null;
  category: string | null;
  shelf_id: string;
  quantity: number;
  unit: string;
  batch_number: string | null;
  manufacture_date: string | null;
  expiry_date: string | null;
  supplier: string | null;
  notes: string | null;
  status: "ACTIVE" | "EXPIRING" | "EMPTY";
}

interface Shelf { id: string; status: string; }

const EMPTY_FORM = {
  name: "",
  sku: "",
  category: "General",
  shelf_id: "",
  quantity: "",
  unit: "units",
  batch_number: "",
  manufacture_date: "",
  expiry_date: "",
  supplier: "",
  notes: "",
  status: "ACTIVE" as "ACTIVE" | "EXPIRING" | "EMPTY",
};

const CATEGORIES = ["General", "Food & Beverage", "Electronics", "Clothing & Apparel", "Pharmaceuticals", "Raw Materials", "Other"];
const UNITS = ["units", "kg", "g", "lbs", "litres", "ml", "boxes", "pallets", "cartons", "rolls"];

// ─── Toast Component ───────────────────────────────────────────────────────────
function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border text-sm font-medium ${
        type === "success"
          ? "bg-zinc-900 border-green-500/30 text-green-400"
          : "bg-zinc-900 border-red-500/30 text-red-400"
      }`}
    >
      {type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100 transition-opacity">
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

// ─── Form Modal ─────────────────────────────────────────────────────────────────
function StockFormModal({
  shelves,
  editItem,
  onClose,
  onSaved,
}: {
  shelves: Shelf[];
  editItem: StockItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState(
    editItem
      ? {
          name: editItem.name,
          sku: editItem.sku ?? "",
          category: editItem.category ?? "General",
          shelf_id: editItem.shelf_id,
          quantity: String(editItem.quantity),
          unit: editItem.unit,
          batch_number: editItem.batch_number ?? "",
          manufacture_date: editItem.manufacture_date ?? "",
          expiry_date: editItem.expiry_date ?? "",
          supplier: editItem.supplier ?? "",
          notes: editItem.notes ?? "",
          status: editItem.status,
        }
      : { ...EMPTY_FORM }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Item name is required.");
    if (!form.shelf_id) return setError("Please select a shelf.");
    setError(null);
    setSaving(true);

    try {
      const payload = {
        ...form,
        quantity: parseInt(form.quantity || "0", 10),
        sku: form.sku || null,
        category: form.category || null,
        batch_number: form.batch_number || null,
        manufacture_date: form.manufacture_date || null,
        expiry_date: form.expiry_date || null,
        supplier: form.supplier || null,
        notes: form.notes || null,
      };

      const url = editItem ? `/api/stock/${editItem.id}` : "/api/stock";
      const method = editItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save");
      }
      onSaved();
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-white/30 placeholder:text-white/20 transition-colors";
  const labelCls = "block text-xs font-medium text-white/50 mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl my-8"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-bold">
              {editItem ? "Edit Stock Item" : "Add New Stock Item"}
            </h2>
            <p className="text-xs text-white/40 mt-0.5">
              {editItem ? "Update the stock record details below." : "Fill in the details to log stock to a shelf."}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Section: Basic Info */}
          <div>
            <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">{"Basic Information"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>{"Item Name"} <span className="text-red-400">{"*"}</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Premium Basmati Rice"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"SKU / Item Code"}</label>
                <input
                  type="text"
                  placeholder="e.g. SKU-0042"
                  value={form.sku}
                  onChange={(e) => set("sku", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"Category"}</label>
                <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Section: Shelf & Quantity */}
          <div>
            <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">{"Shelf & Quantity"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className={labelCls}>{"Assign to Shelf"} <span className="text-red-400">{"*"}</span></label>
                <select value={form.shelf_id} onChange={(e) => set("shelf_id", e.target.value)} className={inputCls} required>
                  <option value="">{"— Select shelf —"}</option>
                  {shelves.map((s) => (
                    <option key={s.id} value={s.id}>{s.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>{"Quantity"}</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.quantity}
                  onChange={(e) => set("quantity", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"Unit"}</label>
                <select value={form.unit} onChange={(e) => set("unit", e.target.value)} className={inputCls}>
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Section: Batch & Dates */}
          <div>
            <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">{"Batch & Dates"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>{"Batch Number"}</label>
                <input
                  type="text"
                  placeholder="e.g. BT-2024-001"
                  value={form.batch_number}
                  onChange={(e) => set("batch_number", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"Manufacture Date"}</label>
                <input
                  type="date"
                  value={form.manufacture_date}
                  onChange={(e) => set("manufacture_date", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"Expiry Date"}</label>
                <input
                  type="date"
                  value={form.expiry_date}
                  onChange={(e) => set("expiry_date", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Section: Supplier & Status */}
          <div>
            <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">{"Supplier & Status"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>{"Supplier"}</label>
                <input
                  type="text"
                  placeholder="e.g. Agro Traders Ltd."
                  value={form.supplier}
                  onChange={(e) => set("supplier", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{"Status"}</label>
                <div className="flex gap-2">
                  {(["ACTIVE", "EXPIRING", "EMPTY"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => set("status", s)}
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                        form.status === s
                          ? s === "ACTIVE"   ? "bg-green-500/20 border-green-500/50 text-green-400"
                          : s === "EXPIRING" ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-400"
                          :                   "bg-red-500/20 border-red-500/50 text-red-400"
                          : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{"Notes"}</label>
                <textarea
                  rows={2}
                  placeholder="Any additional notes about this stock item..."
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  className={`${inputCls} resize-none`}
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 pt-2 border-t border-white/10">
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-black rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Saving..." : editItem ? "Update Item" : "Add to Stock"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function StockDataPage() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<StockItem | null>(null);
  const [search, setSearch] = useState("");
  const [filterShelf, setFilterShelf] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = (message: string, type: "success" | "error") => setToast({ message, type });

  const fetchData = async () => {
    try {
      const [stockRes, shelvesRes] = await Promise.all([
        fetch("/api/stock"),
        fetch("/api/shelves"),
      ]);
      const [stockData, shelvesData] = await Promise.all([stockRes.json(), shelvesRes.json()]);
      setItems(Array.isArray(stockData) ? stockData : []);
      setShelves(Array.isArray(shelvesData) ? shelvesData : []);
    } catch (err) {
      console.error("Failed to fetch stock data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSaved = () => {
    setShowModal(false);
    setEditItem(null);
    showToast(editItem ? "Stock item updated!" : "Stock item added!", "success");
    fetchData();
  };

  const handleDelete = async (item: StockItem) => {
    if (!confirm(`Delete "${item.name}" from ${item.shelf_id}?`)) return;
    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/stock/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      showToast("Stock item deleted.", "success");
      fetchData();
    } catch {
      showToast("Failed to delete item.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const openAdd = () => { setEditItem(null); setShowModal(true); };
  const openEdit = (item: StockItem) => { setEditItem(item); setShowModal(true); };

  const filtered = items.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.sku ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (item.supplier ?? "").toLowerCase().includes(search.toLowerCase());
    const matchShelf = filterShelf === "ALL" || item.shelf_id === filterShelf;
    const matchStatus = filterStatus === "ALL" || item.status === filterStatus;
    return matchSearch && matchShelf && matchStatus;
  });

  const statusStyle = (status: string) =>
    status === "ACTIVE"   ? "bg-green-500/10 text-green-400 border-green-500/20" :
    status === "EXPIRING" ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
    status === "EMPTY"    ? "bg-red-500/10 text-red-400 border-red-500/20" :
                            "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

  const statusEmoji = (status: string) =>
    status === "ACTIVE" ? "🟢" : status === "EXPIRING" ? "🟡" : status === "EMPTY" ? "🔴" : "⚪";

  const isExpiringSoon = (expiry: string | null) => {
    if (!expiry) return false;
    const days = (new Date(expiry).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 30;
  };

  return (
    <>
      <AnimatePresence>
        {showModal && (
          <StockFormModal
            key="modal"
            shelves={shelves}
            editItem={editItem}
            onClose={() => { setShowModal(false); setEditItem(null); }}
            onSaved={handleSaved}
          />
        )}
        {toast && (
          <Toast key="toast" message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{"Stock Data"}</h1>
            <p className="text-white/60 text-sm mt-1">{"Manage detailed records of stock assigned to warehouse shelves."}</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-white text-black rounded-lg text-sm font-semibold hover:bg-white/90 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            {"Add Stock Item"}
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Items", value: items.length, color: "text-white" },
            { label: "Active", value: items.filter((i) => i.status === "ACTIVE").length, color: "text-green-400" },
            { label: "Expiring", value: items.filter((i) => i.status === "EXPIRING").length, color: "text-yellow-400" },
            { label: "Expiring Soon (≤30d)", value: items.filter((i) => isExpiringSoon(i.expiry_date)).length, color: "text-orange-400" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
            >
              <p className="text-xs text-white/40 mb-1">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search by name, SKU, or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-white/30 placeholder:text-white/20"
            />
          </div>
          <select
            value={filterShelf}
            onChange={(e) => setFilterShelf(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-white/30"
          >
            <option value="ALL">{"All Shelves"}</option>
            {shelves.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-white/30"
          >
            <option value="ALL">{"All Statuses"}</option>
            <option value="ACTIVE">{"Active"}</option>
            <option value="EXPIRING">{"Expiring"}</option>
            <option value="EMPTY">{"Empty"}</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 text-white/30 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-white/30">
              <Package className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">{items.length === 0 ? "No stock items yet. Add your first item!" : "No results match your filters."}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    {["Item Name", "SKU", "Shelf", "Qty", "Category", "Supplier", "Expiry Date", "Status", "Actions"].map((col) => (
                      <th key={col} className="px-5 py-3.5 text-xs font-semibold text-white/40 uppercase tracking-wider">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((item, i) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-white">{item.name}</div>
                        {item.batch_number && (
                          <div className="text-[10px] text-white/30 mt-0.5 font-mono">{"Batch: "}{item.batch_number}</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-white/50">{item.sku ?? "—"}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-xs font-mono">{item.shelf_id}</span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold">
                        {item.quantity} <span className="text-white/30 font-normal text-xs">{item.unit}</span>
                      </td>
                      <td className="px-5 py-3.5 text-white/60 text-xs">{item.category ?? "—"}</td>
                      <td className="px-5 py-3.5 text-white/60 text-xs">{item.supplier ?? "—"}</td>
                      <td className="px-5 py-3.5 text-xs">
                        {item.expiry_date ? (
                          <span className={isExpiringSoon(item.expiry_date) ? "text-orange-400 font-semibold" : "text-white/60"}>
                            {new Date(item.expiry_date).toLocaleDateString()}
                            {isExpiringSoon(item.expiry_date) && " ⚠️"}
                          </span>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusStyle(item.status)}`}>
                          {statusEmoji(item.status)} {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEdit(item)}
                            className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            disabled={deletingId === item.id}
                            className="p-1.5 rounded hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            {deletingId === item.id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />
                            }
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          {!loading && filtered.length > 0 && (
            <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs text-white/40">
              <span>{"Showing "}{filtered.length}{" of "}{items.length}{" items"}</span>
              <span>{"Last refreshed: "}{new Date().toLocaleTimeString()}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
