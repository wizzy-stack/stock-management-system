export interface Product {
  productCode: string;
  productName: string;
  category: string;
  quantityInStock: number;
  unitPrice: number;
  supplierName: string;
  dateReceived: string;
}

export interface Warehouse {
  warehouseCode: string;
  warehouseName: string;
  warehouseLocation: string;
}

export interface StockTransaction {
  id: string;
  productCode: string;
  warehouseCode: string;
  transactionDate: string;
  quantityMoved: number;
  transactionType: "IN" | "OUT";
}

export interface User {
  username: string;
}

export interface ReportSummary {
  summary: {
    totalProducts: number;
    totalWarehouses: number;
    totalTransactions: number;
    currentInventoryValue: number;
  };
  reports: {
    daily: ReportPeriod;
    weekly: ReportPeriod;
    monthly: ReportPeriod;
  };
  stockAvailability: (Product & { totalAssetValue: number; status: "Good" | "Low Stock" | "Out of Stock" })[];
}

export interface ReportPeriod {
  period: string;
  totalInQty: number;
  totalOutQty: number;
  totalInValue: number;
  totalOutValue: number;
  count: number;
  movements: {
    code: string;
    name: string;
    quantity: number;
    amount: number;
    txCount: number;
  }[];
}
