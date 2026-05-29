import React, { useState, useEffect } from "react";
import Login from "../frontend-project/components/Login.js";
import ProductPage from "../frontend-project/components/ProductPage.js";
import WarehousePage from "../frontend-project/components/WarehousePage.js";
import TransactionsPage from "../frontend-project/components/TransactionsPage.js";
import ReportsPage from "../frontend-project/components/ReportsPage.js";
import ErdPage from "../frontend-project/components/ErdPage.js";

import { 
  Building2, 
  Layers, 
  CalendarRange, 
  TrendingUp, 
  Database, 
  LogOut, 
  User, 
  Menu, 
  X, 
  ShieldCheck, 
  Clock 
} from "lucide-react";

export default function App() {
  const [username, setUsername] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<"products" | "warehouses" | "transactions" | "reports" | "erd">("reports");
  const [currentTime, setCurrentTime] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("sms_session_token");
    const savedUsername = localStorage.getItem("sms_username");
    if (savedToken && savedUsername) {
      setUsername(savedUsername);
    }
  }, []);

  // Live countdown timer for the Kigali UTC header
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLoginSuccess = (usr: string) => {
    setUsername(usr);
    setCurrentPage("reports");
  };

  const handleLogout = () => {
    if (window.confirm("Confirm logout from StockHub terminal?")) {
      localStorage.removeItem("sms_session_token");
      localStorage.removeItem("sms_username");
      setUsername(null);
      setMobileMenuOpen(false);
    }
  };

  // Auth Guard Gate
  if (!username) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const navItems = [
    { id: "reports" as const, label: "Business Reports", icon: TrendingUp, desc: "Stock ratios and performance audits" },
    { id: "products" as const, label: "Products Catalog", icon: Layers, desc: "Digitized commodity holdings" },
    { id: "warehouses" as const, label: "Warehouse Depots", icon: Building2, desc: "Kigali storage nodes" },
    { id: "transactions" as const, label: "Stock Transactions", icon: CalendarRange, desc: "Stock flow logs & CRUD operations" },
    { id: "erd" as const, label: "Database ERD Modeller", icon: Database, desc: "Entity relation schematics" }
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 font-sans flex text-sm flex-col md:flex-row relative overflow-x-hidden">
      
      {/* SIDEBAR RENDER */}
      <aside className="hidden md:flex flex-col w-72 bg-[#0E1524] border-r border-slate-850 py-6 px-4 shrink-0 transition-all">
        {/* Core logo */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="bg-gradient-to-tr from-cyan-500 to-teal-400 p-2 rounded-xl">
            <ShieldCheck className="h-6 w-6 text-[#0F172A]" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white tracking-wide">StockHub <span className="text-cyan-400">SMS</span></h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">Kigali Terminal &bull; v1.0</p>
          </div>
        </div>

        {/* Current profile info */}
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl mb-6 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-900/40 text-cyan-450 border border-cyan-800/40 shrink-0">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-200 block truncate leading-tight">{username}</span>
            <span className="text-[10px] font-mono text-slate-500 tracking-wide uppercase">Store Manager</span>
          </div>
        </div>

        {/* Navigation directory */}
        <nav className="space-y-1 flex-1">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all text-left cursor-pointer group ${
                  isActive 
                    ? "bg-gradient-to-r from-cyan-500/15 to-teal-400/5 text-cyan-400 border-l-2 border-cyan-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border-l-2 border-transparent"
                }`}
              >
                <item.icon className={`h-5 w-5 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-355"}`} />
                <div>
                  <span className="font-semibold block text-xs tracking-wide">{item.label}</span>
                  <span className="text-[10px] text-slate-500 block leading-tight truncate group-hover:text-slate-400">{item.desc}</span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* System logout actions */}
        <div className="pt-6 border-t border-slate-800/80 mt-auto">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 hover:border-l-2 hover:border-rose-500 transition-all text-left cursor-pointer"
          >
            <LogOut className="h-5 w-5 text-slate-500" />
            <span className="font-semibold text-xs tracking-wide">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <header className="md:hidden flex items-center justify-between bg-[#0E1524] border-b border-slate-850 px-5 py-4 z-30">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-cyan-400" />
          <h1 className="text-sm font-extrabold text-white">StockHub terminal</h1>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 border border-slate-850 rounded-lg text-slate-400"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* MOBILE MENU INTERLAY DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[53px] bg-[#090D16]/95 backdrop-blur-md z-20 flex flex-col p-6 animate-fade-in border-t border-slate-800">
          <div className="bg-slate-900 p-4 rounded-xl mb-6 flex items-center gap-3 border border-slate-800">
            <User className="h-5 w-5 text-cyan-400" />
            <div>
              <span className="text-xs font-bold text-slate-200 block truncate">{username}</span>
              <span className="text-[10px] font-mono text-slate-500">KIGALI STORE MANAGER</span>
            </div>
          </div>

          <nav className="space-y-2 flex-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left cursor-pointer ${
                  currentPage === item.id 
                    ? "bg-slate-900 border border-cyan-800/40 text-cyan-400" 
                    : "text-slate-400 hover:bg-slate-900/60"
                }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="font-semibold text-xs">{item.label}</span>
              </button>
            ))}
          </nav>

          <button
            onClick={handleLogout}
            className="w-full mt-auto flex items-center gap-3 px-4 py-3.5 rounded-xl text-rose-400 bg-rose-950/20 border border-rose-900/40 text-center justify-center cursor-pointer font-bold"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      )}

      {/* PRIMARY WORKSPACE */}
      <main className="flex-1 p-5 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col justify-between">
        
        {/* Workspace Dynamic Header */}
        <div className="z-10 bg-slate-950/40 backdrop-blur-sm border border-slate-800 p-3.5 rounded-2xl mb-8 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
            <span>Kigali Master Server Mode: <strong className="text-emerald-400 uppercase">ONLINE</strong></span>
          </div>
          
          <div className="flex items-center gap-2 text-slate-500">
            <Clock className="h-3 w-3 text-cyan-500" />
            <span className="text-slate-350">{currentTime}</span>
          </div>
        </div>

        {/* Dynamic page content layout switch */}
        <div className="flex-1 w-full relative z-10">
          {currentPage === "products" && <ProductPage />}
          {currentPage === "warehouses" && <WarehousePage />}
          {currentPage === "transactions" && <TransactionsPage />}
          {currentPage === "reports" && <ReportsPage />}
          {currentPage === "erd" && <ErdPage />}
        </div>

        {/* Workspace Footer */}
        <footer className="mt-12 pt-5 border-t border-slate-900 text-center text-slate-550 text-[10px] font-mono select-none">
          StockHub Ltd Kigali Rwanda &bull; TSS Software Development Summative Assessment 2025-2026.
        </footer>
      </main>

    </div>
  );
}
