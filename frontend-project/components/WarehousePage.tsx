import React, { useState, useEffect } from "react";
import api from "../api.js";
import { PlusCircle, Search, RefreshCw, Home, CheckCircle2, AlertTriangle, MapPin } from "lucide-react";
import { Warehouse } from "../../src/types.js";

interface WarehousePageProps {
  onRefreshTrigger?: () => void;
}

export default function WarehousePage({ onRefreshTrigger }: WarehousePageProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search states
  const [searchQuery, setSearchQuery] = useState("");

  // Form states
  const [warehouseCode, setWarehouseCode] = useState("");
  const [warehouseName, setWarehouseName] = useState("");
  const [warehouseLocation, setWarehouseLocation] = useState("");

  const loadWarehouses = async () => {
    setLoading(true);
    try {
      const response = await api.get("/warehouses");
      setWarehouses(response.data);
    } catch (err: any) {
      setError("Failed to fetch warehouse registry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWarehouses();
  }, []);

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warehouseCode || !warehouseName || !warehouseLocation) {
      setError("All fields are mandatory.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.post("/warehouses", {
        warehouseCode: warehouseCode.trim().toUpperCase(),
        warehouseName: warehouseName.trim(),
        warehouseLocation: warehouseLocation.trim()
      });

      if (response.data.success) {
        setSuccess(`Warehouse node '${warehouseName}' successfully cataloged in core database.`);
        // Reset form
        setWarehouseCode("");
        setWarehouseName("");
        setWarehouseLocation("");
        // Reload list
        loadWarehouses();
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to record warehouse code. Ensure warehouse code is unique.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredWarehouses = warehouses.filter(w => {
    return w.warehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           w.warehouseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
           w.warehouseLocation.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Home className="text-cyan-400 h-6 w-6" />
            Depot and Warehouse Nodes
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Register distribution warehouses and storage depots in Kigali City. (Insert Operation)
          </p>
        </div>
        <button
          onClick={loadWarehouses}
          className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium rounded-lg text-slate-300 border border-slate-800 bg-slate-900/40 hover:bg-slate-900 transition-colors"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Reload Depots
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-200">Catalog New Node</h2>
              <p className="text-xs text-slate-400 mt-1">
                Establish new warehouse codes and geo-locations for StockHub stock logistics.
              </p>
            </div>

            {error && (
              <div className="bg-rose-950/30 border border-rose-900/50 text-rose-300 p-3 rounded-xl text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 p-3 rounded-xl text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleCreateWarehouse} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Warehouse Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WH-KGL-01"
                  value={warehouseCode}
                  onChange={(e) => setWarehouseCode(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Warehouse Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kimironko Storage Yard"
                  value={warehouseName}
                  onChange={(e) => setWarehouseName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Location (Kigali, Rwanda) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kimironko, Gasabo District"
                  value={warehouseLocation}
                  onChange={(e) => setWarehouseLocation(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-[#0F172A] bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    Register Depot Node
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* List Panel */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          {/* Query Filter */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search warehouses by code, name, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl overflow-hidden flex-1 flex flex-col justify-between min-h-[400px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                <RefreshCw className="h-8 w-8 animate-spin text-cyan-400" />
                <span className="font-mono text-xs">Accessing depot registry...</span>
              </div>
            ) : filteredWarehouses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <Home className="h-10 w-10 mb-2 text-slate-600" />
                <p className="text-sm">No warehouses cataloged</p>
                <p className="text-xs text-slate-600 mt-1">Insert a new depot in the left panel.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
                {filteredWarehouses.map((w) => (
                  <div
                    key={w.warehouseCode}
                    className="bg-slate-900/60 border border-slate-800 hover:border-cyan-500/45 p-5 rounded-2xl relative overflow-hidden transition-all group hover:-translate-y-0.5"
                  >
                    <div className="absolute right-0 top-0 h-16 w-16 bg-cyan-500/5 rounded-bl-full border-l border-b border-slate-800 group-hover:bg-cyan-500/10 transition-colors" />
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <span className="bg-cyan-950/50 border border-cyan-800/60 text-cyan-400 font-mono text-xs px-2.5 py-0.5 rounded-lg font-semibold">
                          {w.warehouseCode}
                        </span>
                      </div>
                      
                      <div>
                        <h3 className="text-base font-bold text-slate-200">{w.warehouseName}</h3>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-cyan-500" />
                          {w.warehouseLocation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="bg-slate-900/40 p-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Showing {filteredWarehouses.length} depot structures</span>
              <span>Total Active Nodes: {warehouses.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
