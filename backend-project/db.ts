import fs from "fs";
import path from "path";
import mongoose from "mongoose";

const DB_FILE_PATH = path.join(process.cwd(), "backend-project", "local-db.json");

// Ensure folder exists
const dbDir = path.dirname(DB_FILE_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export interface IProduct {
  productCode: string;
  productName: string;
  category: string;
  quantityInStock: number;
  unitPrice: number;
  supplierName: string;
  dateReceived: string;
}

export interface IWarehouse {
  warehouseCode: string;
  warehouseName: string;
  warehouseLocation: string;
}

export interface IStockTransaction {
  id: string; // Transaction code / random ID
  productCode: string;
  warehouseCode: string;
  transactionDate: string;
  quantityMoved: number;
  transactionType: "IN" | "OUT"; // "IN" (Stock In) or "OUT" (Stock Out)
}

export interface IUser {
  username: string;
  password: string; // Plain text or hash (for simplicity in practical code, let's keep standard strings so store managers can log in)
}

// Global in-memory storage state for JSON fallback
interface ILocalDB {
  users: IUser[];
  products: IProduct[];
  warehouses: IWarehouse[];
  transactions: IStockTransaction[];
}

let localData: ILocalDB = {
  users: [
    // Pre-create a default admin/manager user as specified by: "4. Create a user account having username and password."
    { username: "admin", password: "password123" },
    { username: "manager", password: "kigali2026" }
  ],
  products: [
    {
      productCode: "PROD001",
      productName: "Refined Sugar 50kg",
      category: "Food Staples",
      quantityInStock: 120,
      unitPrice: 45000,
      supplierName: "Kigali Wholesalers Ltd",
      dateReceived: "2026-05-15"
    },
    {
      productCode: "PROD002",
      productName: "Cooking Oil 20L",
      category: "Cooking Essentials",
      quantityInStock: 85,
      unitPrice: 38000,
      supplierName: "East Africa Builders & Suppliers",
      dateReceived: "2026-05-20"
    }
  ],
  warehouses: [
    {
      warehouseCode: "WH001",
      warehouseName: "Gikondo Central Warehouse",
      warehouseLocation: "Gikondo, Kigali"
    },
    {
      warehouseCode: "WH002",
      warehouseName: "Nyabugogo Retail Depot",
      warehouseLocation: "Nyabugogo, Kigali"
    }
  ],
  transactions: [
    {
      id: "TX-1001",
      productCode: "PROD001",
      warehouseCode: "WH001",
      transactionDate: "2026-05-25",
      quantityMoved: 50,
      transactionType: "IN"
    },
    {
      id: "TX-1002",
      productCode: "PROD001",
      warehouseCode: "WH001",
      transactionDate: "2026-05-27",
      quantityMoved: 10,
      transactionType: "OUT"
    }
  ]
};

// Load or save helper for file DB
function loadLocalDB(): ILocalDB {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const content = fs.readFileSync(DB_FILE_PATH, "utf-8");
      return JSON.parse(content);
    }
    // Write defaults if not exist
    saveLocalDB(localData);
    return localData;
  } catch (err) {
    console.error("Failed to load local DB, using defaults:", err);
    return localData;
  }
}

function saveLocalDB(data: ILocalDB) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save local DB:", err);
  }
}

// MongoDB Schemas & Connection
let isMongoActive = false;

// Define schemas just in case MONGODB_URI is provided
const ProductSchema = new mongoose.Schema<IProduct>({
  productCode: { type: String, required: true, unique: true },
  productName: { type: String, required: true },
  category: { type: String, required: true },
  quantityInStock: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  supplierName: { type: String, required: true },
  dateReceived: { type: String, required: true }
});

const WarehouseSchema = new mongoose.Schema<IWarehouse>({
  warehouseCode: { type: String, required: true, unique: true },
  warehouseName: { type: String, required: true },
  warehouseLocation: { type: String, required: true }
});

const StockTransactionSchema = new mongoose.Schema<IStockTransaction>({
  id: { type: String, required: true, unique: true },
  productCode: { type: String, required: true },
  warehouseCode: { type: String, required: true },
  transactionDate: { type: String, required: true },
  quantityMoved: { type: Number, required: true },
  transactionType: { type: String, required: true, enum: ["IN", "OUT"] }
});

const UserSchema = new mongoose.Schema<IUser>({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

let ProductModel: mongoose.Model<IProduct>;
let WarehouseModel: mongoose.Model<IWarehouse>;
let StockTransactionModel: mongoose.Model<IStockTransaction>;
let UserModel: mongoose.Model<IUser>;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("-----------------------------------------");
    console.log("MONGODB_URI not set in environment.");
    console.log(`Running Stock Management System in LOCAL DATABASE Mode.`);
    console.log(`File: ${DB_FILE_PATH}`);
    console.log("To connect to a live MongoDB cluster, configure MONGODB_URI.");
    console.log("-----------------------------------------");
    localData = loadLocalDB();
    return;
  }

  try {
    console.log(`Attempting to connect to MongoDB: ${uri.replace(/\/\/.*@/, "//***:***@")}`);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    isMongoActive = true;
    console.log("Successfully connected to MongoDB database!");

    // Set up MongoDB Models
    ProductModel = mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
    WarehouseModel = mongoose.models.Warehouse || mongoose.model<IWarehouse>("Warehouse", WarehouseSchema);
    StockTransactionModel = mongoose.models.StockTransaction || mongoose.model<IStockTransaction>("StockTransaction", StockTransactionSchema);
    UserModel = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

    // Bootstrap default user in Mongo if database is empty
    const adminCount = await UserModel.countDocuments({});
    if (adminCount === 0) {
      await UserModel.create({ username: "admin", password: "password123" });
      await UserModel.create({ username: "manager", password: "kigali2026" });
      console.log("Bootstrapped default users in MongoDB");
    }

    // Bootstrap default products / warehouses in Mongo if empty
    const prodCount = await ProductModel.countDocuments({});
    if (prodCount === 0) {
      await ProductModel.insertMany(localData.products);
      await WarehouseModel.insertMany(localData.warehouses);
      await StockTransactionModel.insertMany(localData.transactions);
      console.log("Bootstrapped initial sample collections in MongoDB");
    }

  } catch (err) {
    console.warn("MongoDB connection failed! Falling back to robust Local Database engine.", err);
    console.log(`Running in LOCAL DATABASE Mode file fallback: ${DB_FILE_PATH}`);
    isMongoActive = false;
    localData = loadLocalDB();
  }
}

// UNIFIED HIGH-LEVEL CRUD ENGINE
export const db = {
  isMongoDB: () => isMongoActive,

  users: {
    find: async (): Promise<IUser[]> => {
      if (isMongoActive) {
        return await UserModel.find({});
      }
      return loadLocalDB().users;
    },
    findOne: async (query: { username: string }): Promise<IUser | null> => {
      if (isMongoActive) {
        return await UserModel.findOne(query);
      }
      const data = loadLocalDB();
      return data.users.find(u => u.username === query.username) || null;
    },
    create: async (user: IUser): Promise<IUser> => {
      if (isMongoActive) {
        return await UserModel.create(user);
      }
      const data = loadLocalDB();
      if (data.users.some(u => u.username === user.username)) {
        throw new Error("User already exists");
      }
      data.users.push(user);
      saveLocalDB(data);
      return user;
    }
  },

  products: {
    find: async (): Promise<IProduct[]> => {
      if (isMongoActive) {
        return await ProductModel.find({});
      }
      return loadLocalDB().products;
    },
    findOne: async (query: { productCode: string }): Promise<IProduct | null> => {
      if (isMongoActive) {
        return await ProductModel.findOne(query);
      }
      const data = loadLocalDB();
      return data.products.find(p => p.productCode === query.productCode) || null;
    },
    create: async (product: IProduct): Promise<IProduct> => {
      if (isMongoActive) {
        return await ProductModel.create(product);
      }
      const data = loadLocalDB();
      if (data.products.some(p => p.productCode === product.productCode)) {
        throw new Error("Product code already exists");
      }
      data.products.push(product);
      saveLocalDB(data);
      return product;
    },
    updateStock: async (productCode: string, newStock: number): Promise<void> => {
      if (isMongoActive) {
        await ProductModel.updateOne({ productCode }, { $set: { quantityInStock: newStock } });
        return;
      }
      const data = loadLocalDB();
      const product = data.products.find(p => p.productCode === productCode);
      if (product) {
        product.quantityInStock = newStock;
        saveLocalDB(data);
      }
    }
  },

  warehouses: {
    find: async (): Promise<IWarehouse[]> => {
      if (isMongoActive) {
        return await WarehouseModel.find({});
      }
      return loadLocalDB().warehouses;
    },
    create: async (warehouse: IWarehouse): Promise<IWarehouse> => {
      if (isMongoActive) {
        return await WarehouseModel.create(warehouse);
      }
      const data = loadLocalDB();
      if (data.warehouses.some(w => w.warehouseCode === warehouse.warehouseCode)) {
        throw new Error("Warehouse code already exists");
      }
      data.warehouses.push(warehouse);
      saveLocalDB(data);
      return warehouse;
    }
  },

  transactions: {
    find: async (): Promise<IStockTransaction[]> => {
      if (isMongoActive) {
        return await StockTransactionModel.find({});
      }
      return loadLocalDB().transactions;
    },
    findOne: async (query: { id: string }): Promise<IStockTransaction | null> => {
      if (isMongoActive) {
        return await StockTransactionModel.findOne({ id: query.id });
      }
      const data = loadLocalDB();
      return data.transactions.find(tx => tx.id === query.id) || null;
    },
    create: async (tx: IStockTransaction): Promise<IStockTransaction> => {
      if (isMongoActive) {
        return await StockTransactionModel.create(tx);
      }
      const data = loadLocalDB();
      data.transactions.push(tx);
      saveLocalDB(data);
      return tx;
    },
    update: async (id: string, updated: Partial<IStockTransaction>): Promise<IStockTransaction | null> => {
      if (isMongoActive) {
        return await StockTransactionModel.findOneAndUpdate({ id }, { $set: updated }, { new: true });
      }
      const data = loadLocalDB();
      const index = data.transactions.findIndex(tx => tx.id === id);
      if (index !== -1) {
        data.transactions[index] = { ...data.transactions[index], ...updated };
        saveLocalDB(data);
        return data.transactions[index];
      }
      return null;
    },
    delete: async (id: string): Promise<boolean> => {
      if (isMongoActive) {
        const res = await StockTransactionModel.deleteOne({ id });
        return res.deletedCount > 0;
      }
      const data = loadLocalDB();
      const lengthBefore = data.transactions.length;
      data.transactions = data.transactions.filter(tx => tx.id !== id);
      saveLocalDB(data);
      return data.transactions.length < lengthBefore;
    }
  }
};
