import React, { useState, useEffect } from "react";
import api from "../api.js";
import { ReportSummary, ReportPeriod } from "../../src/types.js";
import { RefreshCw, TrendingUp, AlertOctagon, Layers, Coins, ClipboardList, TrendingDown, ArrowBigUpDash, ArrowBigDownDash } from "lucide-react";

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Toggle between intervals
  const [selectedInterval, setSelectedInterval] = useState<"daily" | "weekly" | "monthly">("weekly");

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/reports");
      setReportData(response.data);
    } catch (err: any) {
      setError("Failed to construct business intelligence audit. Check connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  if (loading && !reportData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <RefreshCw className="h-10 w-10 animate-spin text-cyan-400" />
        <span className="font-mono text-xs">Generating analytical reports...</span>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="bg-rose-950/20 border border-rose-900/50 p-6 rounded-2xl text-center max-w-lg mx-auto my-12">
        <AlertOctagon className="h-10 w-10 text-rose-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-200">Analytical Error</h3>
        <p className="text-slate-400 text-sm mt-1">{error || "Failed to assemble analytics logs."}</p>
        <button
          onClick={loadReport}
          className="mt-4 px-4 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-cyan-400 cursor-pointer font-mono"
        >
          Retry Calculation
        </button>
      </div>
    );
  }

  const { summary, reports, stockAvailability } = reportData;
  const currentPeriodReport: ReportPeriod = reports[selectedInterval];

  // Derive alert statistics
  const lowStockItems = stockAvailability.filter(p => p.status === "Low Stock");
  const outOfStockItems = stockAvailability.filter(p => p.status === "Out of Stock");

  // Custom SVG Bar Chart calculation values for visual representation
  const maxInflow = Math.max(...currentPeriodReport.movements.map(m => m.quantity), 10);

  return (
    <div className="space-y-8 font-sans">
      
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="text-cyan-400 h-6 w-6" />
            StockHub Business Reports
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Analyze available stock values, stock-in flowlines, and stock-out distributions.
          </p>
        </div>
        
        {/* Toggle navigation & Refresh */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-850 flex items-center gap-1">
            {(["daily", "weekly", "monthly"] as const).map((interval) => (
              <button
                key={interval}
                onClick={() => setSelectedInterval(interval)}
                className={`px-3 py-1.5 font-mono text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                  selectedInterval === interval
                    ? "bg-gradient-to-tr from-cyan-500 to-teal-400 text-[#0F172A]"
                    : "text-slate-400 hover:text-slate-250"
                }`}
              >
                {interval === "daily" ? "Daily (Today)" : interval === "weekly" ? "Weekly (7D)" : "Monthly (30D)"}
              </button>
            ))}
          </div>

          <button
            onClick={loadReport}
            className="p-2 border border-slate-800 bg-slate-900/40 rounded-xl text-slate-400 hover:text-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Bento Grid Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        {/* Valuation Total Product */}
        <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Catalogued Vault</span>
            <Layers className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-4">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-100">{summary.totalProducts}</span>
            <span className="text-xs text-slate-400 block mt-1">active products cataloged</span>
          </div>
        </div>

        {/* Current Inventory Asset Value */}
        <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Vault Valuation</span>
            <Coins className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            <span className="text-xl md:text-2xl font-extrabold text-emerald-400">
              {summary.currentInventoryValue.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 font-mono block mt-1 uppercase">Rwandan Franc (RWF)</span>
          </div>
        </div>

        {/* Selected Period Inflow */}
        <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Inflows ({selectedInterval})</span>
            <ArrowBigUpDash className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            <span className="text-2xl md:text-3xl font-extrabold text-emerald-400">+{currentPeriodReport.totalInQty}</span>
            <span className="text-xs text-slate-400 block mt-1">
              units loaded in / valued at {currentPeriodReport.totalInValue.toLocaleString()} RWF
            </span>
          </div>
        </div>

        {/* Selected Period Outflow */}
        <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Outflows ({selectedInterval})</span>
            <ArrowBigDownDash className="h-4 w-4 text-rose-450" />
          </div>
          <div className="mt-4">
            <span className="text-2xl md:text-3xl font-extrabold text-rose-400">-{currentPeriodReport.totalOutQty}</span>
            <span className="text-xs text-slate-400 block mt-1">
              units moved out / valued at {currentPeriodReport.totalOutValue.toLocaleString()} RWF
            </span>
          </div>
        </div>

      </div>

      {/* Critical Core Warnings Banner (if any) */}
      {(outOfStockItems.length > 0 || lowStockItems.length > 0) && (
        <div className="bg-amber-950/20 border border-amber-900/60 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-start gap-3">
            <AlertOctagon className="h-5 w-5 text-amber-500 animate-pulse shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-300">Warehouse Safety Stock Warnings</h4>
              <p className="text-xs text-amber-400/80 mt-1">
                Kigali Depot holds <span className="font-bold underline">{outOfStockItems.length}</span> depletion lists and <span className="font-bold underline">{lowStockItems.length}</span> low stock profiles needing supplier reconciliation.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {outOfStockItems.map(p => (
              <span key={p.productCode} className="bg-rose-950/50 border border-rose-800/60 text-rose-300 font-mono text-[9px] px-2 py-0.5 rounded-md font-semibold">
                {p.productCode} (Out)
              </span>
            ))}
            {lowStockItems.slice(0, 3).map(p => (
              <span key={p.productCode} className="bg-amber-950/50 border border-amber-800/60 text-amber-300 font-mono text-[9px] px-2 py-0.5 rounded-md font-semibold">
                {p.productCode} ({p.quantityInStock})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Graphics Visualizer: SVG Chart left & Products Available Stocks breakdown right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* SVG Movements Volume comparisons */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-200">Distribution Volume Analysis</h3>
            <p className="text-xs text-slate-400 mt-1">
              Top recorded movements in quantity of stock during the chosen interval.
            </p>
          </div>

          {currentPeriodReport.movements.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 py-12">
              <ClipboardList className="h-8 w-8 text-slate-700 mb-2" />
              <span className="text-xs font-mono">No flowlines recorded in this window.</span>
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col justify-center">
              {currentPeriodReport.movements.slice(0, 5).map((move) => {
                const percent = Math.floor((move.quantity / maxInflow) * 100);
                const isOut = move.name.endsWith("(OUT)");
                return (
                  <div key={move.code + move.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-350 truncate font-medium max-w-[200px]">{move.name}</span>
                      <span className="font-mono text-slate-400 font-bold">
                        {move.quantity} units ({move.txCount} tx)
                      </span>
                    </div>
                    {/* SVG Progress bar */}
                    <div className="w-full h-3 bg-[#0F172A] border border-slate-800/60 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.max(percent, 8)}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOut 
                            ? "bg-gradient-to-r from-rose-500 to-amber-500" 
                            : "bg-gradient-to-r from-emerald-500 to-cyan-500"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Available Stocks Breakdown */}
        <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-200">Current Stock Assets</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Current available quantities and calculated values.
              </p>
            </div>
            <span className="bg-slate-950 px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-400 border border-slate-850">
              Total items: {stockAvailability.length}
            </span>
          </div>

          <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
            {stockAvailability.map((p) => (
              <div
                key={p.productCode}
                className="bg-[#0F172A]/70 border border-slate-850 p-3 rounded-xl flex items-center justify-between hover:border-slate-800"
              >
                <div className="flex items-start gap-2 max-w-[65%]">
                  <span className="bg-slate-900 border border-slate-800 font-mono text-[9px] font-semibold text-cyan-400 px-2 py-0.5 rounded-lg shrink-0 mt-0.5">
                    {p.productCode}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-200 truncate block">{p.productName}</span>
                    <span className="text-[10px] text-slate-500 block truncate">{p.category} &bull; Supplier: {p.supplierName}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-mono font-bold ${
                    p.status === "Out of Stock" 
                      ? "text-rose-450" 
                      : p.status === "Low Stock" 
                        ? "text-amber-400" 
                        : "text-emerald-400"
                  }`}>
                    {p.quantityInStock} left
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                    {p.totalAssetValue.toLocaleString()} RWF
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
