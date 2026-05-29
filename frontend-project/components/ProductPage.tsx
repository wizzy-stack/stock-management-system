import React, { useState, useEffect } from "react";
import api from "../api.js";
import { PlusCircle, Search, RefreshCw, Layers, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { Product } from "../../src/types.js";

interface ProductPageProps {
  onRefreshTrigger?: () => void;
}

export default function ProductPage({ onRefreshTrigger }: ProductPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  // Form states
  const [productCode, setProductCode] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [quantityInStock, setQuantityInStock] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [dateReceived, setDateReceived] = useState(new Date().toISOString().split("T")[0]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err: any) {
      setError("Failed to fetch product ledger. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productCode || !productName || !category || !quantityInStock || !unitPrice || !supplierName || !dateReceived) {
      setError("All fields are mandatory.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.post("/products", {
        productCode: productCode.trim().toUpperCase(),
        productName: productName.trim(),
        category: category.trim(),
        quantityInStock,
        unitPrice,
        supplierName: supplierName.trim(),
        dateReceived
      });

      if (response.data.success) {
        setSuccess(`Product '${productName}' successfully registered and added to database.`);
        // Reset form
        setProductCode("");
        setProductName("");
        setCategory("");
        setQuantityInStock("");
        setUnitPrice("");
        setSupplierName("");
        setDateReceived(new Date().toISOString().split("T")[0]);
        // Reload products list
        loadProducts();
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to catalog product. Ensure product code is unique.");
    } finally {
      setSubmitting(false);
    }
  };

  // Extract unique categories for filter dropdown/chips
  const categories = ["ALL", ...Array.from(new Set(products.map(p => p.category)))];

  // Filter products based on search query and category
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.productCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "ALL" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="text-cyan-400 h-6 w-6" />
            Product Holdings Catalog
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure product profiles and initial stock levels. (Insert Operation)
          </p>
        </div>
        <button
          onClick={loadProducts}
          className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium rounded-lg text-slate-300 border border-slate-800 bg-slate-900/40 hover:bg-slate-900 transition-colors"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Reload Catalog
        </button>
      </div>

      {/* Main Grid: Form Left, Database List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Container */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-200">Catalog New Product</h2>
              <p className="text-xs text-slate-400 mt-1">
                Insert a digital product passport into the StockHub registry system.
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

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Product Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PROD-102"
                  value={productCode}
                  onChange={(e) => setProductCode(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Basmati Rice 25kg"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Grains"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Unit Price (RWF) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 15000"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Initial Stock <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 100"
                    value={quantityInStock}
                    onChange={(e) => setQuantityInStock(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Date Received <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dateReceived}
                    onChange={(e) => setDateReceived(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Supplier Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kigali Agro Distributors"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-[#0F172A] bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 transition-all font-sans cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    Register Product Info
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Database List Container */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          {/* Query Filters */}
          <div className="flex flex-col md:flex-row gap-4 justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search products by code, name, or supplier..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 font-mono text-xs rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === "ALL" ? "Category: All Products" : `Category: ${cat}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table Ledger */}
          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl overflow-hidden flex-1 flex flex-col justify-between min-h-[400px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                <RefreshCw className="h-8 w-8 animate-spin text-cyan-400" />
                <span className="font-mono text-xs">Accessing stock registers...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <Layers className="h-10 w-10 mb-2 text-slate-600" />
                <p className="text-sm">No products found in database</p>
                <p className="text-xs text-slate-600 mt-1">Try resetting search filters or register a new item.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-mono uppercase tracking-wider">
                      <th className="py-4 px-6">Product Code</th>
                      <th className="py-4 px-6">Description</th>
                      <th className="py-4 px-6">Category</th>
                      <th className="py-4 px-6 text-right">In Stock</th>
                      <th className="py-4 px-6 text-right">Unit Price</th>
                      <th className="py-4 px-6">Supplier</th>
                      <th className="py-4 px-6">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {filteredProducts.map((p) => {
                      const lStock = p.quantityInStock <= 20;
                      const oStock = p.quantityInStock === 0;

                      return (
                        <tr key={p.productCode} className="hover:bg-slate-900/20 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-cyan-400">
                            {p.productCode}
                          </td>
                          <td className="py-4 px-6">
                            <div className="font-semibold text-slate-200">{p.productName}</div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="bg-slate-800/60 border border-slate-700/40 text-slate-300 font-mono text-[10px] uppercase px-2 py-0.5 rounded-md">
                              {p.category}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right font-semibold font-mono">
                            <div className="flex items-center justify-end gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${oStock ? "bg-red-500 animate-pulse" : lStock ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
                              <span className={oStock ? "text-rose-400 line-through" : lStock ? "text-amber-400" : "text-emerald-400"}>
                                {p.quantityInStock}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 block">
                              {oStock ? "OUT" : lStock ? "LOW" : "STABLE"}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right font-mono text-slate-300">
                            {p.unitPrice.toLocaleString()} RWF
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-400">
                            {p.supplierName}
                          </td>
                          <td className="py-4 px-6 text-xs font-mono text-slate-500">
                            {p.dateReceived}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="bg-slate-900/40 p-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Showing {filteredProducts.length} computed products</span>
              <span>Total Active Listings: {products.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
