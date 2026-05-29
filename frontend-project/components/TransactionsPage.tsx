import React, { useState, useEffect } from "react";
import api from "../api.js";
import { PlusCircle, Search, RefreshCw, ArrowBigDownDash, ArrowBigUpDash, Edit3, Trash2, CheckCircle2, AlertTriangle, Calendar, X } from "lucide-react";
import { Product, Warehouse, StockTransaction } from "../../src/types.js";

interface TransactionsPageProps {
  onRefreshTrigger?: () => void;
}

export default function TransactionsPage({ onRefreshTrigger }: TransactionsPageProps) {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("ALL");

  // Form (Insert) states
  const [productCode, setProductCode] = useState("");
  const [warehouseCode, setWarehouseCode] = useState("");
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split("T")[0]);
  const [quantityMoved, setQuantityMoved] = useState("");
  const [transactionType, setTransactionType] = useState<"IN" | "OUT">("IN");

  // Edit Modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [editProductCode, setEditProductCode] = useState("");
  const [editWarehouseCode, setEditWarehouseCode] = useState("");
  const [editTransactionDate, setEditTransactionDate] = useState("");
  const [editQuantityMoved, setEditQuantityMoved] = useState("");
  const [editTransactionType, setEditTransactionType] = useState<"IN" | "OUT">("IN");

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [txRes, prodRes, whRes] = await Promise.all([
        api.get("/transactions"),
        api.get("/products"),
        api.get("/warehouses")
      ]);
      setTransactions(txRes.data);
      setProducts(prodRes.data);
      setWarehouses(whRes.data);

      // Auto select default values for inputs if not set
      if (prodRes.data.length > 0 && !productCode) {
        setProductCode(prodRes.data[0].productCode);
      }
      if (whRes.data.length > 0 && !warehouseCode) {
        setWarehouseCode(whRes.data[0].warehouseCode);
      }
    } catch (err: any) {
      setError("Failed to coordinate database logs. Make sure server is online.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productCode || !warehouseCode || !transactionDate || !quantityMoved || !transactionType) {
      setError("Please specify all transaction requirements.");
      return;
    }

    const qty = parseInt(quantityMoved);
    if (isNaN(qty) || qty <= 0) {
      setError("Please insert a positive quantity.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.post("/transactions", {
        productCode,
        warehouseCode,
        transactionDate,
        quantityMoved: qty,
        transactionType
      });

      if (response.data.success) {
        setSuccess(`Transaction logs recorded successfully. Product holding level updated.`);
        setQuantityMoved("");
        loadData();
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to commit stock transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (tx: StockTransaction) => {
    setEditingTxId(tx.id);
    setEditProductCode(tx.productCode);
    setEditWarehouseCode(tx.warehouseCode);
    setEditTransactionDate(tx.transactionDate);
    setEditQuantityMoved(tx.quantityMoved.toString());
    setEditTransactionType(tx.transactionType);
    setEditModalOpen(true);
  };

  const handleUpdateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTxId || !editProductCode || !editWarehouseCode || !editTransactionDate || !editQuantityMoved) {
      setError("Please outline all modification fields.");
      return;
    }

    const qty = parseInt(editQuantityMoved);
    if (isNaN(qty) || qty <= 0) {
      setError("Please outline a valid numeric quantity.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await api.put(`/transactions/${editingTxId}`, {
        productCode: editProductCode,
        warehouseCode: editWarehouseCode,
        transactionDate: editTransactionDate,
        quantityMoved: qty,
        transactionType: editTransactionType
      });

      if (response.data.success) {
        setSuccess(`Transaction ${editingTxId} modified. Quantity levels safely recalculated.`);
        setEditModalOpen(false);
        setEditingTxId(null);
        loadData();
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to alter stock transaction details.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!window.confirm(`Are you sure you want to rollback and delete Transaction ${id}? This will safely reset the product storage levels accordingly.`)) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.delete(`/transactions/${id}`);
      if (response.data.success) {
        setSuccess(response.data.message || `Transaction ${id} deleted successfully.`);
        loadData();
        if (onRefreshTrigger) onRefreshTrigger();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || `Failed to rollback transaction ${id}.`);
    } finally {
      setLoading(false);
    }
  };

  // Helper matching names
  const getProductName = (code: string) => {
    const p = products.find(prod => prod.productCode === code);
    return p ? p.productName : code;
  };

  const getWarehouseName = (code: string) => {
    const w = warehouses.find(wh => wh.warehouseCode === code);
    return w ? w.warehouseName : code;
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.productCode.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tx.warehouseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          getProductName(tx.productCode).toLowerCase().includes(searchQuery.toLowerCase()) ||
                          getWarehouseName(tx.warehouseCode).toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedTypeFilter === "ALL" || tx.transactionType === selectedTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Calendar className="text-cyan-400 h-6 w-6" />
            Stock Operations Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Perform complete CRUD operations to manage Stock In and Stock Out movements.
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium rounded-lg text-slate-300 border border-slate-800 bg-slate-900/40 hover:bg-slate-900 transition-colors"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          Refresh Registry
        </button>
      </div>

      {/* Main Panel Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Create Form */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden h-fit">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-200">Record New movement</h2>
              <p className="text-xs text-slate-400 mt-1">
                Post transactional shifts (IN/OUT) between products and warehouses. (Insert Operation)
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

            {products.length === 0 || warehouses.length === 0 ? (
              <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl text-xs text-slate-400 text-center">
                Select products and warehouses tabs first to register catalogs before posting movements.
              </div>
            ) : (
              <form onSubmit={handleCreateTransaction} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Select Product <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    {products.map(prod => (
                      <option key={prod.productCode} value={prod.productCode}>
                        {prod.productCode} &bull; {prod.productName} ({prod.quantityInStock} left)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Select Warehouse Location <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={warehouseCode}
                    onChange={(e) => setWarehouseCode(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    {warehouses.map(wh => (
                      <option key={wh.warehouseCode} value={wh.warehouseCode}>
                        {wh.warehouseCode} &bull; {wh.warehouseName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                      Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={transactionType}
                      onChange={(e) => setTransactionType(e.target.value as "IN" | "OUT")}
                      className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    >
                      <option value="IN">IN (Stock In)</option>
                      <option value="OUT">OUT (Stock Out)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                      Quantity <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 50"
                      value={quantityMoved}
                      onChange={(e) => setQuantityMoved(e.target.value)}
                      className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Transaction Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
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
                      Commit Transaction
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Ledger Table (Retrieve, Update, Delete Action keys) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search ledger by TX-code, product, depot, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>
            <div>
              <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 font-mono text-xs rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Types (IN & OUT)</option>
                <option value="IN">IN (Stock-In only)</option>
                <option value="OUT">OUT (Stock-Out only)</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl overflow-hidden flex-1 flex flex-col justify-between min-h-[400px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
                <RefreshCw className="h-8 w-8 animate-spin text-cyan-400" />
                <span className="font-mono text-xs">Opening transaction folders...</span>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <Calendar className="h-10 w-10 mb-2 text-slate-600" />
                <p className="text-sm">No recorded stock movements found</p>
                <p className="text-xs text-slate-600 mt-1">Insert an operation in the left menu to build history.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-mono uppercase tracking-wider">
                      <th className="py-4 px-6">Transaction ID</th>
                      <th className="py-4 px-6">Product Details</th>
                      <th className="py-4 px-6">Depot Node</th>
                      <th className="py-4 px-6">Date</th>
                      <th className="py-4 px-6 text-center">Type</th>
                      <th className="py-4 px-6 text-right">Quantity</th>
                      <th className="py-4 px-6 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {filteredTransactions.map((tx) => {
                      const isArrival = tx.transactionType === "IN";
                      return (
                        <tr key={tx.id} className="hover:bg-slate-900/20 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-slate-300">
                            {tx.id}
                          </td>
                          <td className="py-4 px-6">
                            <div className="font-semibold text-slate-200">{getProductName(tx.productCode)}</div>
                            <span className="text-[10px] font-mono text-cyan-400">{tx.productCode}</span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-slate-300 text-xs font-medium">{getWarehouseName(tx.warehouseCode)}</div>
                            <span className="text-[10px] text-slate-500 font-mono">{tx.warehouseCode}</span>
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                            {tx.transactionDate}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              isArrival 
                                ? "bg-emerald-950/40 border-emerald-800 text-emerald-400" 
                                : "bg-rose-950/40 border-rose-800 text-rose-400"
                            }`}>
                              {isArrival ? <ArrowBigUpDash className="h-3 w-3 shrink-0" /> : <ArrowBigDownDash className="h-3 w-3 shrink-0" />}
                              STOCK {tx.transactionType}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right font-mono font-semibold text-slate-200">
                            {tx.quantityMoved}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center items-center gap-2">
                              <button
                                onClick={() => handleEditClick(tx)}
                                title="Edit transaction details"
                                className="p-2 border border-slate-800 rounded-lg text-slate-400 hover:border-cyan-500 hover:text-cyan-400 transition-colors cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTransaction(tx.id)}
                                title="Rollback and Delete transaction"
                                className="p-2 border border-slate-800 rounded-lg text-slate-400 hover:border-rose-500 hover:text-rose-400 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="bg-slate-900/40 p-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Showing {filteredTransactions.length} operations</span>
              <span>Total Transactions: {transactions.length}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Edit transaction Dialog / Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-[#020617]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl relative shadow-2xl p-6 overflow-hidden">
            <button
              onClick={() => { setEditModalOpen(false); setEditingTxId(null); }}
              className="absolute right-4 top-4 p-1.5 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-100 hover:border-slate-700 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6">
              <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono border border-cyan-800 px-2 py-0.5 rounded-md uppercase font-semibold">
                Editing: {editingTxId}
              </span>
              <h3 className="text-lg font-bold text-slate-100 mt-2">Modify Stock Operation</h3>
              <p className="text-xs text-slate-400 mt-1">
                Changing details automatically calculates dynamic holdings.
              </p>
            </div>

            <form onSubmit={handleUpdateTransaction} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Associated Product
                </label>
                <select
                  value={editProductCode}
                  onChange={(e) => setEditProductCode(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
                >
                  {products.map(prod => (
                    <option key={prod.productCode} value={prod.productCode}>
                      {prod.productCode} &bull; {prod.productName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Assigned Warehouse Depot
                </label>
                <select
                  value={editWarehouseCode}
                  onChange={(e) => setEditWarehouseCode(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
                >
                  {warehouses.map(wh => (
                    <option key={wh.warehouseCode} value={wh.warehouseCode}>
                      {wh.warehouseCode} &bull; {wh.warehouseName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Operation Type
                  </label>
                  <select
                    value={editTransactionType}
                    onChange={(e) => setEditTransactionType(e.target.value as "IN" | "OUT")}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
                  >
                    <option value="IN font-mono">IN (Stock In)</option>
                    <option value="OUT font-mono">OUT (Stock Out)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                    Quantity Moved
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 10"
                    value={editQuantityMoved}
                    onChange={(e) => setEditQuantityMoved(e.target.value)}
                    className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-400 uppercase tracking-widest mb-1.5">
                  Change Date
                </label>
                <input
                  type="date"
                  required
                  value={editTransactionDate}
                  onChange={(e) => setEditTransactionDate(e.target.value)}
                  className="w-full bg-[#0F172A] border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none font-mono"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => { setEditModalOpen(false); setEditingTxId(null); }}
                  className="w-1/2 py-2.5 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-2.5 rounded-xl text-xs font-semibold text-[#0F172A] bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 transition cursor-pointer flex justify-center items-center"
                >
                  {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Confirm Overlap"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
