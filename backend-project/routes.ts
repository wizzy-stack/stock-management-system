import { Router, Request, Response } from "express";
import { db, IProduct, IWarehouse, IStockTransaction, IUser } from "./db.js";

const router = Router();

// Helper helper to handle route errors cleanly
const asyncHandler = (fn: (req: Request, res: Response) => Promise<any>) => {
  return (req: Request, res: Response) => {
    fn(req, res).catch((err) => {
      console.error(err);
      res.status(500).json({ error: err.message || "An internal server error occurred" });
    });
  };
};

// -------------------------------------------------------------
// AUTHENTICATION ROUTES
// -------------------------------------------------------------

// POST /api/auth/login
router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await db.users.findOne({ username });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Return simple user object (No jwt package installation needed - simple, high performance auth token)
    return res.json({
      success: true,
      user: { username: user.username },
      token: `sms-session-${user.username}-${Date.now()}`
    });
  })
);

// POST /api/auth/register
router.post(
  "/auth/register",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const existing = await db.users.findOne({ username });
    if (existing) {
      return res.status(400).json({ error: "Username is already registered" });
    }

    const newUser = await db.users.create({ username, password });
    return res.status(201).json({
      success: true,
      user: { username: newUser.username }
    });
  })
);

// -------------------------------------------------------------
// PRODUCT ENDPOINTS (Insert & Retrieve)
// -------------------------------------------------------------

// GET /api/products
router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const results = await db.products.find();
    return res.json(results);
  })
);

// POST /api/products (Insert operation)
router.post(
  "/products",
  asyncHandler(async (req, res) => {
    const { productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;

    if (!productCode || !productName || !category || quantityInStock === undefined || unitPrice === undefined || !supplierName || !dateReceived) {
      return res.status(400).json({ error: "All product attributes are required" });
    }

    const parsedQty = parseInt(quantityInStock);
    const parsedPrice = parseFloat(unitPrice);

    if (isNaN(parsedQty) || parsedQty < 0) {
      return res.status(400).json({ error: "Quantity in stock must be a non-negative number" });
    }
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: "Unit price must be a non-negative number" });
    }

    // Check unique productCode
    const existing = await db.products.findOne({ productCode });
    if (existing) {
      return res.status(400).json({ error: `Product with code ${productCode} already exists` });
    }

    const newProduct: IProduct = {
      productCode,
      productName,
      category,
      quantityInStock: parsedQty,
      unitPrice: parsedPrice,
      supplierName,
      dateReceived
    };

    const saved = await db.products.create(newProduct);
    return res.status(201).json({ success: true, product: saved });
  })
);

// -------------------------------------------------------------
// WAREHOUSE ENDPOINTS (Insert & Retrieve)
// -------------------------------------------------------------

// GET /api/warehouses
router.get(
  "/warehouses",
  asyncHandler(async (req, res) => {
    const results = await db.warehouses.find();
    return res.json(results);
  })
);

// POST /api/warehouses (Insert operation)
router.post(
  "/warehouses",
  asyncHandler(async (req, res) => {
    const { warehouseCode, warehouseName, warehouseLocation } = req.body;

    if (!warehouseCode || !warehouseName || !warehouseLocation) {
      return res.status(400).json({ error: "All warehouse attributes are required" });
    }

    // Check unique warehouseCode
    const warehouses = await db.warehouses.find();
    if (warehouses.some(w => w.warehouseCode === warehouseCode)) {
      return res.status(400).json({ error: `Warehouse with code ${warehouseCode} already exists` });
    }

    const newWarehouse: IWarehouse = {
      warehouseCode,
      warehouseName,
      warehouseLocation
    };

    const saved = await db.warehouses.create(newWarehouse);
    return res.status(201).json({ success: true, warehouse: saved });
  })
);

// -------------------------------------------------------------
// STOCK TRANSACTION ENDPOINTS (CRUD supported fully on Transactions)
// -------------------------------------------------------------

// GET /api/transactions (Retrieve)
router.get(
  "/transactions",
  asyncHandler(async (req, res) => {
    const results = await db.transactions.find();
    return res.json(results);
  })
);

// POST /api/transactions (Insert & Auto-Update Inventory Stock)
router.post(
  "/transactions",
  asyncHandler(async (req, res) => {
    const { productCode, warehouseCode, transactionDate, quantityMoved, transactionType } = req.body;

    if (!productCode || !warehouseCode || !transactionDate || quantityMoved === undefined || !transactionType) {
      return res.status(400).json({ error: "All transaction attributes are required" });
    }

    const qty = parseInt(quantityMoved);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: "Quantity moved must be a positive integer" });
    }

    if (transactionType !== "IN" && transactionType !== "OUT") {
      return res.status(400).json({ error: "Transaction type must be 'IN' or 'OUT'" });
    }

    // Verify Product exists
    const product = await db.products.findOne({ productCode });
    if (!product) {
      return res.status(404).json({ error: `Product with code ${productCode} does not exist` });
    }

    // Verify Warehouse exists
    const warehouses = await db.warehouses.find();
    const warehouseEx = warehouses.find(w => w.warehouseCode === warehouseCode);
    if (!warehouseEx) {
      return res.status(404).json({ error: `Warehouse with code ${warehouseCode} does not exist` });
    }

    // Validate quantities for OUT transaction
    if (transactionType === "OUT" && product.quantityInStock < qty) {
      return res.status(400).json({
        error: `Insufficient stock for product ${product.productName}. Requested ${qty}, but only ${product.quantityInStock} items available in stock.`
      });
    }

    // Write transaction
    const txId = "TX-" + Math.floor(1000 + Math.random() * 9000);
    const newTx: IStockTransaction = {
      id: txId,
      productCode,
      warehouseCode,
      transactionDate,
      quantityMoved: qty,
      transactionType
    };

    // Save transaction
    const savedTx = await db.transactions.create(newTx);

    // Auto update stock in inventory
    const multiplier = transactionType === "IN" ? 1 : -1;
    const nextStock = product.quantityInStock + (qty * multiplier);
    await db.products.updateStock(productCode, nextStock);

    return res.status(201).json({ success: true, transaction: savedTx, updatedStock: nextStock });
  })
);

// PUT /api/transactions/:id (Update & Auto-Revert + Re-Apply Inventory Stock)
router.put(
  "/transactions/:id",
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { transactionDate, quantityMoved, transactionType, productCode, warehouseCode } = req.body;

    const existingTx = await db.transactions.findOne({ id });
    if (!existingTx) {
      return res.status(404).json({ error: `Transaction with ID ${id} not found` });
    }

    const finalProductCode = productCode || existingTx.productCode;
    const finalType = transactionType || existingTx.transactionType;
    const finalQty = quantityMoved !== undefined ? parseInt(quantityMoved) : existingTx.quantityMoved;

    if (isNaN(finalQty) || finalQty <= 0) {
      return res.status(400).json({ error: "Quantity moved must be a positive integer" });
    }

    // Step 1: Revert previous transaction from previous product's stock before applying new details
    const originalProd = await db.products.findOne({ productCode: existingTx.productCode });
    if (originalProd) {
      // Reverting old stock: if it was IN, we subtract original qty. If OUT, we add original qty.
      const revertMultiplier = existingTx.transactionType === "IN" ? -1 : 1;
      const revertedStock = originalProd.quantityInStock + (existingTx.quantityMoved * revertMultiplier);
      await db.products.updateStock(existingTx.productCode, revertedStock);
    }

    // Step 2: Fetch details of final product
    const finalProduct = await db.products.findOne({ productCode: finalProductCode });
    if (!finalProduct) {
      // Since product is invalid, we must revert back our transaction change on original product and return error
      if (originalProd) {
        await db.products.updateStock(existingTx.productCode, originalProd.quantityInStock);
      }
      return res.status(404).json({ error: `Target product ${finalProductCode} does not exist` });
    }

    // Step 3: Check if new stock levels remain positive for OUT transactions
    if (finalType === "OUT" && finalProduct.quantityInStock < finalQty) {
      // Revert the rollback to keep things stable
      if (originalProd) {
        await db.products.updateStock(existingTx.productCode, originalProd.quantityInStock);
      }
      return res.status(400).json({
        error: `Insufficient stock for output transaction. Required ${finalQty}, but only ${finalProduct.quantityInStock} is available.`
      });
    }

    // Step 4: Apply new stock change to final product
    const applyMultiplier = finalType === "IN" ? 1 : -1;
    const nextStock = finalProduct.quantityInStock + (finalQty * applyMultiplier);
    await db.products.updateStock(finalProductCode, nextStock);

    // Step 5: Update the actual transaction record
    const updatedTx = await db.transactions.update(id, {
      productCode: finalProductCode,
      warehouseCode: warehouseCode || existingTx.warehouseCode,
      transactionDate: transactionDate || existingTx.transactionDate,
      quantityMoved: finalQty,
      transactionType: finalType
    });

    return res.json({ success: true, transaction: updatedTx, updatedStock: nextStock });
  })
);

// DELETE /api/transactions/:id (Delete & Revert Inventory Stock)
router.delete(
  "/transactions/:id",
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const tx = await db.transactions.findOne({ id });
    if (!tx) {
      return res.status(404).json({ error: `Transaction with ID ${id} not found` });
    }

    // Verify Product exists so we can rollback
    const product = await db.products.findOne({ productCode: tx.productCode });
    if (product) {
      // Revert stock: subtraction if IN, addition if OUT
      const revertMultiplier = tx.transactionType === "IN" ? -1 : 1;
      const revertedStock = product.quantityInStock + (tx.quantityMoved * revertMultiplier);
      if (revertedStock < 0) {
        return res.status(400).json({
          error: "Cannot delete this transaction. Reverting it will cause stock level to drop below zero."
        });
      }
      await db.products.updateStock(tx.productCode, revertedStock);
    }

    // Delete transaction
    await db.transactions.delete(id);
    return res.json({ success: true, message: `Transaction ${id} deleted successfully and stock levels reverted.` });
  })
);

// -------------------------------------------------------------
// REPORTS ENGINE (Daily, Weekly, Monthly)
// -------------------------------------------------------------

router.get(
  "/reports",
  asyncHandler(async (req, res) => {
    const products = await db.products.find();
    const warehouses = await db.warehouses.find();
    const transactions = await db.transactions.find();

    const now = new Date();

    // Utility filters
    const isToday = (dateStr: string) => {
      const d = new Date(dateStr);
      return d.toDateString() === now.toDateString();
    };

    const isThisWeek = (dateStr: string) => {
      const d = new Date(dateStr);
      const diffTime = Math.abs(now.getTime() - d.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    };

    const isThisMonth = (dateStr: string) => {
      const d = new Date(dateStr);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    };

    // Helper statistics calculator
    const getTransactionStats = (txList: IStockTransaction[]) => {
      let totalInQty = 0;
      let totalOutQty = 0;
      let totalInValue = 0;
      let totalOutValue = 0;

      txList.forEach(tx => {
        const prod = products.find(p => p.productCode === tx.productCode);
        const price = prod ? prod.unitPrice : 0;
        if (tx.transactionType === "IN") {
          totalInQty += tx.quantityMoved;
          totalInValue += tx.quantityMoved * price;
        } else {
          totalOutQty += tx.quantityMoved;
          totalOutValue += tx.quantityMoved * price;
        }
      });

      return { totalInQty, totalOutQty, totalInValue, totalOutValue, count: txList.length };
    };

    // Periods calculations
    const todayTX = transactions.filter(tx => isToday(tx.transactionDate));
    const weekTX = transactions.filter(tx => isThisWeek(tx.transactionDate));
    const monthTX = transactions.filter(tx => isThisMonth(tx.transactionDate));

    const dailyStats = getTransactionStats(todayTX);
    const weeklyStats = getTransactionStats(weekTX);
    const monthlyStats = getTransactionStats(monthTX);

    // Available Stock Breakdown (Product lists categorizations)
    const stockAvailability = products.map(p => {
      let status: "Good" | "Low Stock" | "Out of Stock" = "Good";
      if (p.quantityInStock === 0) status = "Out of Stock";
      else if (p.quantityInStock <= 20) status = "Low Stock";

      return {
        ...p,
        totalAssetValue: p.quantityInStock * p.unitPrice,
        status
      };
    });

    // Stock-In Breakdowns & Stock-Out Breakdowns grouped by product
    const getStockGroupings = (txList: IStockTransaction[]) => {
      const groups: { [code: string]: { code: string; name: string; quantity: number; amount: number; txCount: number } } = {};
      txList.forEach(tx => {
        const key = `${tx.productCode}_${tx.transactionType}`;
        const prod = products.find(p => p.productCode === tx.productCode);
        const name = prod ? prod.productName : tx.productCode;
        const price = prod ? prod.unitPrice : 0;

        if (!groups[key]) {
          groups[key] = {
            code: tx.productCode,
            name: `${name} (${tx.transactionType})`,
            quantity: 0,
            amount: 0,
            txCount: 0
          };
        }
        groups[key].quantity += tx.quantityMoved;
        groups[key].amount += tx.quantityMoved * price;
        groups[key].txCount += 1;
      });

      return Object.values(groups);
    };

    return res.json({
      summary: {
        totalProducts: products.length,
        totalWarehouses: warehouses.length,
        totalTransactions: transactions.length,
        currentInventoryValue: stockAvailability.reduce((sum, p) => sum + p.totalAssetValue, 0)
      },
      reports: {
        daily: {
          period: "Today",
          ...dailyStats,
          movements: getStockGroupings(todayTX)
        },
        weekly: {
          period: "Past 7 Days",
          ...weeklyStats,
          movements: getStockGroupings(weekTX)
        },
        monthly: {
          period: "This Month",
          ...monthlyStats,
          movements: getStockGroupings(monthTX)
        }
      },
      stockAvailability
    });
  })
);

export default router;
