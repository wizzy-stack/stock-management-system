import React, { useState } from "react";
import { Database, Link2, Info, CheckCircle, ShieldCheck, ChevronRight } from "lucide-react";

export default function ErdPage() {
  const [selectedEntity, setSelectedEntity] = useState<string | null>("Product");

  const entities = {
    Product: {
      name: "Product Collection/Table",
      pk: "productCode (String)",
      fk: "None",
      attributes: [
        { name: "productCode", type: "String", desc: "Primary Key. Unique identifier for products.", keyType: "PK" },
        { name: "productName", type: "String", desc: "Corporate descriptor of the commodity.", keyType: "" },
        { name: "category", type: "String", desc: "Taxonomy group e.g. Staples, Oils.", keyType: "" },
        { name: "quantityInStock", type: "Number", desc: "Current countable stock level inside StockHub.", keyType: "" },
        { name: "unitPrice", type: "Number", desc: "Unit price expressed in Rwandan Francs (RWF).", keyType: "" },
        { name: "supplierName", type: "String", desc: "Source wholesale distributor's trading name.", keyType: "" },
        { name: "dateReceived", type: "String / Date", desc: "Timestamp when profile was cataloged.", keyType: "" }
      ],
      relations: "Has a One-to-Many (1:N) relationship with StockTransaction. (One product can be referenced in multiple stock transaction records)."
    },
    Warehouse: {
      name: "Warehouse Collection/Table",
      pk: "warehouseCode (String)",
      fk: "None",
      attributes: [
        { name: "warehouseCode", type: "String", desc: "Primary Key. Unique index of physical depot structures.", keyType: "PK" },
        { name: "warehouseName", type: "String", desc: "Standard human identifier label (e.g. Gikondo Central).", keyType: "" },
        { name: "warehouseLocation", type: "String", desc: "Physical sector/cell location in Kigali City.", keyType: "" }
      ],
      relations: "Has a One-to-Many (1:N) relationship with StockTransaction. (One warehouse can host multiple stock transactions)."
    },
    StockTransaction: {
      name: "StockTransaction Collection/Table",
      pk: "id (String) [Generated]",
      fk: "productCode (References Product), warehouseCode (References Warehouse)",
      attributes: [
        { name: "id", type: "String", desc: "Primary Key. Unique code denoting the logistics event.", keyType: "PK" },
        { name: "productCode", type: "String", desc: "Foreign Key. Links movement to specific Product entity.", keyType: "FK" },
        { name: "warehouseCode", type: "String", desc: "Foreign Key. Links movement to specific Warehouse depot.", keyType: "FK" },
        { name: "transactionDate", type: "String / Date", desc: "Physical calendar date of the movement.", keyType: "" },
        { name: "quantityMoved", type: "Number", desc: "Positive integer count of transfer unit loads.", keyType: "" },
        { name: "transactionType", type: "String [IN | OUT]", desc: "Enumerated control state. IN (Stock arrival) or OUT (Stock departure).", keyType: "" }
      ],
      relations: "Has Many-to-One (N:1) relationships linking back as child to both Product and Warehouse tables."
    },
    User: {
      name: "User Security Account Table",
      pk: "username (String)",
      fk: "None",
      attributes: [
        { name: "username", type: "String", desc: "Primary Key. Store manager sign-in username.", keyType: "PK" },
        { name: "password", type: "String", desc: "Plaintext/SHA passphrase credential.", keyType: "" }
      ],
      relations: "Standalone security authentication entity. Manages auth authorization state across SMS pages."
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Database className="text-cyan-400 h-6 w-6" />
          Interactive ERD Modeller
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Technical relational layout of the Stock Management System (SMS) database schema. (Task 1 Assessment Requirements)
        </p>
      </div>

      {/* Relational diagram workspace */}
      <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl relative overflow-hidden min-h-[460px] flex flex-col justify-between">
        <div className="absolute top-2 right-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-2 rounded-lg">
          <Info className="h-3 w-3 text-cyan-400" />
          Click tables or relations to inspect attributes
        </div>

        {/* Graphical Schema Model Canvas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 relative z-10">
          
          {/* PRODUCT CARD */}
          <button
            onClick={() => setSelectedEntity("Product")}
            className={`text-left self-center p-5 rounded-2xl border transition-all ${
              selectedEntity === "Product"
                ? "bg-cyan-950/20 border-cyan-500 shadow-lg shadow-cyan-500/5 ring-1 ring-cyan-500"
                : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800 mb-3">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">Product Catalog</span>
              <span className="bg-cyan-900/30 border border-cyan-800/60 text-[9px] px-1.5 py-0.5 rounded-md text-cyan-300 font-mono">1</span>
            </div>
            
            <div className="space-y-1 text-xs text-slate-300 font-mono">
              <div className="flex items-center text-cyan-300 font-bold">
                <span className="text-cyan-500 mr-1 opacity-70">🔑</span> productCode (PK)
              </div>
              <div className="pl-5 text-slate-500 text-[10px]">productName</div>
              <div className="pl-5 text-slate-500 text-[10px]">category</div>
              <div className="pl-5 text-slate-500 text-[10px]">quantityInStock</div>
              <div className="pl-5 text-slate-500 text-[10px]">unitPrice</div>
              <div className="pl-5 text-slate-500 text-[10px]">supplierName</div>
              <div className="pl-5 text-slate-500 text-[10px]">dateReceived</div>
            </div>
          </button>

          {/* STOCK TRANSACTION - RECIPIENT */}
          <div className="flex flex-col items-center justify-center relative">
            
            {/* Cardinality Connectors lines (SVG simulation) */}
            <div className="hidden md:block absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-500 opacity-30 z-0" />
            
            <button
              onClick={() => setSelectedEntity("StockTransaction")}
              className={`relative z-10 text-left p-5 rounded-2xl border transition-all w-full ${
                selectedEntity === "StockTransaction"
                  ? "bg-teal-950/20 border-teal-500 shadow-lg shadow-teal-500/5 ring-1 ring-teal-500"
                  : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800 mb-3">
                <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest">StockTransaction</span>
                <span className="bg-teal-900/30 border border-teal-800/60 text-[9px] px-1.5 py-0.5 rounded-md text-teal-300 font-mono">N</span>
              </div>
              
              <div className="space-y-1 text-xs text-slate-300 font-mono">
                <div className="flex items-center text-teal-300 font-bold">
                  <span className="text-teal-500 mr-1 opacity-70">🔑</span> id (PK)
                </div>
                <div className="flex items-center text-cyan-400 font-medium">
                  <span className="text-cyan-500/65 mr-1 text-xs">🔗</span> productCode (FK)
                </div>
                <div className="flex items-center text-amber-400 font-medium">
                  <span className="text-amber-500/65 mr-1 text-xs">🔗</span> warehouseCode (FK)
                </div>
                <div className="pl-5 text-slate-500 text-[10px]">transactionDate</div>
                <div className="pl-5 text-slate-500 text-[10px]">quantityMoved</div>
                <div className="pl-5 text-slate-500 text-[10px]">transactionType</div>
              </div>
            </button>

            <span className="bg-slate-900 border border-slate-800 px-3 py-1 mt-4 rounded-full text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <Link2 className="h-3 w-3 text-teal-400" />
              1:N Cardinality linkages
            </span>
          </div>

          {/* WAREHOUSE CARD */}
          <button
            onClick={() => setSelectedEntity("Warehouse")}
            className={`text-left self-center p-5 rounded-2xl border transition-all ${
              selectedEntity === "Warehouse"
                ? "bg-amber-950/20 border-amber-500 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500"
                : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800 mb-3">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">Warehouse Node</span>
              <span className="bg-amber-900/30 border border-amber-800/60 text-[9px] px-1.5 py-0.5 rounded-md text-amber-300 font-mono">1</span>
            </div>
            
            <div className="space-y-1 text-xs text-slate-300 font-mono">
              <div className="flex items-center text-amber-300 font-bold">
                <span className="text-amber-500 mr-1 opacity-70">🔑</span> warehouseCode (PK)
              </div>
              <div className="pl-5 text-slate-500 text-[10px]">warehouseName</div>
              <div className="pl-5 text-slate-500 text-[10px]">warehouseLocation</div>
            </div>
          </button>

        </div>

        {/* Legend block of Crow's foot notation */}
        <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-xl text-xs flex flex-wrap gap-6 text-slate-400 font-mono justify-center">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-cyan-500/20 border border-cyan-500 rounded-sm" />
            <span>Product (Parent Entity)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-amber-500/20 border border-amber-500 rounded-sm" />
            <span>Warehouse (Parent Entity)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-teal-500/20 border border-teal-500 rounded-sm" />
            <span>StockTransaction (Relational Child Entity)</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🔑 PK: Primary Key</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🔗 FK: Foreign Key</span>
          </div>
        </div>
      </div>

      {/* Relational Inspector */}
      {selectedEntity && (
        <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2">
            <div className="bg-cyan-950 p-2 border border-cyan-800/70 rounded-xl">
              <Database className="h-4 w-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{entities[selectedEntity as keyof typeof entities].name}</h3>
              <p className="text-xs text-slate-400 mt-1">Detailed database field configurations.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 overflow-hidden border border-slate-800 rounded-xl">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-850 p-4 text-slate-400">
                    <th className="p-3">Attribute Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Designation</th>
                    <th className="p-3">Description Map</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 font-mono bg-slate-950/40">
                  {entities[selectedEntity as keyof typeof entities].attributes.map((attr) => (
                    <tr key={attr.name}>
                      <td className={`p-3 font-semibold ${attr.keyType === "PK" ? "text-cyan-400" : attr.keyType === "FK" ? "text-teal-400" : ""}`}>
                        {attr.name}
                      </td>
                      <td className="p-3 text-slate-550">{attr.type}</td>
                      <td className="p-3">
                        {attr.keyType ? (
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            attr.keyType === "PK" ? "bg-cyan-950 text-cyan-455 border border-cyan-800" : "bg-teal-950 text-teal-450 border border-teal-800"
                          }`}>
                            {attr.keyType}
                          </span>
                        ) : (
                          <span className="text-slate-600 font-light">&mdash;</span>
                        )}
                      </td>
                      <td className="p-3 text-[11px] text-slate-400">{attr.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-xl space-y-4">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                Relational Logic Map
              </span>
              <div className="bg-[#0F172A] p-4 border border-slate-850 rounded-xl space-y-3">
                <div className="flex gap-2">
                  <CheckCircle className="h-4 w-4 text-cyan-450 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">
                    <span className="font-bold block mb-1 text-slate-200">Primary Key Mapping:</span>
                    {entities[selectedEntity as keyof typeof entities].pk}
                  </p>
                </div>
                <div className="flex gap-2">
                  <CheckCircle className="h-4 w-4 text-cyan-450 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">
                    <span className="font-bold block mb-1 text-slate-200">Foreign Key Mapping:</span>
                    {entities[selectedEntity as keyof typeof entities].fk}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                {entities[selectedEntity as keyof typeof entities].relations}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
