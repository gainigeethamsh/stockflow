import express from "express";
import type { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

interface Customer {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
}

interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  product?: Product;
}

interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  created_at: string;
  items: OrderItem[];
  customer?: Customer;
}

interface DatabaseSchema {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  nextIds: {
    products: number;
    customers: number;
    orders: number;
    orderItems: number;
  };
}

const DB_FILE = path.join(process.cwd(), "db.json");

const initialData: DatabaseSchema = {
  products: [
    { id: 1, name: "Wireless Mouse", sku: "SKU-WM001", price: 899.00, quantity: 50 },
    { id: 2, name: "Mechanical Keyboard", sku: "SKU-KB002", price: 2499.00, quantity: 40 },
    { id: 3, name: "27\" Monitor", sku: "SKU-MN003", price: 18999.00, quantity: 15 },
    { id: 4, name: "USB-C Hub", sku: "SKU-HB004", price: 1299.00, quantity: 30 },
    { id: 5, name: "Laptop Stand", sku: "SKU-LS005", price: 1499.00, quantity: 60 },
    { id: 6, name: "Webcam HD", sku: "SKU-WC006", price: 2999.00, quantity: 25 },
    { id: 7, name: "Noise Cancelling Headphones", sku: "SKU-NH007", price: 4999.00, quantity: 20 },
    { id: 8, name: "External SSD 1TB", sku: "SKU-ES008", price: 6999.00, quantity: 18 },
    { id: 9, name: "HDMI Cable 2m", sku: "SKU-HC009", price: 399.00, quantity: 100 },
    { id: 10, name: "Desk Lamp LED", sku: "SKU-DL010", price: 799.00, quantity: 40 },
    { id: 11, name: "Bluetooth Speaker", sku: "SKU-BS011", price: 1999.00, quantity: 35 },
    { id: 12, name: "Mouse Pad XL", sku: "SKU-MP012", price: 599.00, quantity: 75 },
    { id: 13, name: "Power Bank 20000mAh", sku: "SKU-PB013", price: 1799.00, quantity: 22 },
    { id: 14, name: "Cooling Pad", sku: "SKU-CP014", price: 1199.00, quantity: 8 },
    { id: 15, name: "USB Flash Drive 64GB", sku: "SKU-FD015", price: 499.00, quantity: 5 }
  ],
  customers: [
    { id: 1, full_name: "Arjun Sharma", email: "arjun.sharma@gmail.com", phone: "9876543210" },
    { id: 2, full_name: "Priya Patel", email: "priya.patel@gmail.com", phone: "9845123456" },
    { id: 3, full_name: "Rahul Mehta", email: "rahul.mehta@outlook.com", phone: "9731245678" },
    { id: 4, full_name: "Sneha Reddy", email: "sneha.reddy@gmail.com", phone: "9654321987" },
    { id: 5, full_name: "Vikram Singh", email: "vikram.singh@yahoo.com", phone: "9512345678" },
    { id: 6, full_name: "Anjali Nair", email: "anjali.nair@gmail.com", phone: "9423156789" },
    { id: 7, full_name: "Karthik Iyer", email: "karthik.iyer@gmail.com", phone: "9387654321" },
    { id: 8, full_name: "Divya Joshi", email: "divya.joshi@outlook.com", phone: "9276543210" },
    { id: 9, full_name: "Rohan Gupta", email: "rohan.gupta@gmail.com", phone: "9165432109" },
    { id: 10, full_name: "Meera Krishnan", email: "meera.krishnan@gmail.com", phone: "9054321876" }
  ],
  orders: [
    {
      id: 1,
      customer_id: 1,
      total_amount: 1798.00,
      created_at: "2026-05-30T10:00:00.000Z",
      items: [
        { id: 1, order_id: 1, product_id: 1, quantity: 2 }
      ]
    },
    {
      id: 2,
      customer_id: 2,
      total_amount: 3098.00,
      created_at: "2026-05-30T11:30:00.000Z",
      items: [
        { id: 2, order_id: 2, product_id: 2, quantity: 1 },
        { id: 3, order_id: 2, product_id: 12, quantity: 1 }
      ]
    },
    {
      id: 3,
      customer_id: 3,
      total_amount: 18999.00,
      created_at: "2026-05-30T14:15:00.000Z",
      items: [
        { id: 4, order_id: 3, product_id: 3, quantity: 1 }
      ]
    },
    {
      id: 4,
      customer_id: 4,
      total_amount: 3795.00,
      created_at: "2026-05-30T16:45:00.000Z",
      items: [
        { id: 5, order_id: 4, product_id: 4, quantity: 2 },
        { id: 6, order_id: 4, product_id: 9, quantity: 3 }
      ]
    },
    {
      id: 5,
      customer_id: 5,
      total_amount: 4999.00,
      created_at: "2026-05-31T08:20:00.000Z",
      items: [
        { id: 7, order_id: 5, product_id: 7, quantity: 1 }
      ]
    },
    {
      id: 6,
      customer_id: 6,
      total_amount: 13998.00,
      created_at: "2026-05-31T09:10:00.000Z",
      items: [
        { id: 8, order_id: 6, product_id: 8, quantity: 2 }
      ]
    },
    {
      id: 7,
      customer_id: 7,
      total_amount: 4498.00,
      created_at: "2026-05-31T11:00:00.000Z",
      items: [
        { id: 9, order_id: 7, product_id: 6, quantity: 1 },
        { id: 10, order_id: 7, product_id: 5, quantity: 1 }
      ]
    },
    {
      id: 8,
      customer_id: 8,
      total_amount: 2798.00,
      created_at: "2026-05-31T12:35:00.000Z",
      items: [
        { id: 11, order_id: 8, product_id: 11, quantity: 1 },
        { id: 12, order_id: 8, product_id: 10, quantity: 1 }
      ]
    },
    {
      id: 9,
      customer_id: 9,
      total_amount: 2797.00,
      created_at: "2026-05-31T13:15:00.000Z",
      items: [
        { id: 13, order_id: 9, product_id: 13, quantity: 1 },
        { id: 14, order_id: 9, product_id: 15, quantity: 2 }
      ]
    },
    {
      id: 10,
      customer_id: 10,
      total_amount: 2499.00,
      created_at: "2026-05-31T14:40:00.000Z",
      items: [
        { id: 15, order_id: 10, product_id: 2, quantity: 1 }
      ]
    }
  ],
  nextIds: {
    products: 16,
    customers: 11,
    orders: 11,
    orderItems: 16
  }
};

// Database Read/Write helper utilities
function getDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
      return initialData;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading db file, falling back to seed data:", error);
    return initialData;
  }
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to db file:", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.use(express.json());

  // =====================================================================
  // API Endpoints (Express matching Python FastAPI routes exactly)
  // =====================================================================

  // --- 1. PRODUCT MANAGEMENT ---
  app.get("/api/products", (req: Request, res: Response) => {
    const db = getDatabase();
    res.json(db.products);
  });

  app.get("/api/products/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const product = db.products.find(p => p.id === id);
    if (!product) {
       res.status(404).json({ detail: `Product with ID ${id} not found` });
       return;
    }
    res.json(product);
  });

  app.post("/api/products", (req: Request, res: Response) => {
    const db = getDatabase();
    const { name, sku, price, quantity } = req.body;

    if (!name || !sku || price === undefined || quantity === undefined) {
       res.status(400).json({ detail: "Missing required fields: name, sku, price, quantity" });
       return;
    }

    if (price < 0) {
       res.status(400).json({ detail: "Price must be non-negative" });
       return;
    }

    if (quantity < 0) {
       res.status(400).json({ detail: "Quantity cannot be negative" });
       return;
    }

    // SKU must be unique
    const skuConflict = db.products.some(p => p.sku.toLowerCase() === sku.toLowerCase());
    if (skuConflict) {
       res.status(400).json({ detail: `Product SKU Code '${sku}' already exists` });
       return;
    }

    const newProduct: Product = {
      id: db.nextIds.products++,
      name,
      sku,
      price: parseFloat(price),
      quantity: parseInt(quantity)
    };

    db.products.unshift(newProduct); // prepend so it appears at top
    saveDatabase(db);
    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const productIdx = db.products.findIndex(p => p.id === id);

    if (productIdx === -1) {
       res.status(404).json({ detail: `Product with ID ${id} not found` });
       return;
    }

    const { name, sku, price, quantity } = req.body;

    if (price !== undefined && price < 0) {
       res.status(400).json({ detail: "Price must be non-negative" });
       return;
    }

    if (quantity !== undefined && quantity < 0) {
       res.status(400).json({ detail: "Quantity cannot be negative" });
       return;
    }

    if (sku) {
      const skuConflict = db.products.some(p => p.id !== id && p.sku.toLowerCase() === sku.toLowerCase());
      if (skuConflict) {
         res.status(400).json({ detail: `Conflict: Another product with the updated SKU code already exists` });
         return;
      }
    }

    const currentProduct = db.products[productIdx];
    db.products[productIdx] = {
      ...currentProduct,
      name: name ?? currentProduct.name,
      sku: sku ?? currentProduct.sku,
      price: price !== undefined ? parseFloat(price) : currentProduct.price,
      quantity: quantity !== undefined ? parseInt(quantity) : currentProduct.quantity
    };

    saveDatabase(db);
    res.json(db.products[productIdx]);
  });

  app.delete("/api/products/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const productIdx = db.products.findIndex(p => p.id === id);

    if (productIdx === -1) {
       res.status(404).json({ detail: `Product with ID ${id} not found` });
       return;
    }

    const deletedProduct = db.products[productIdx];
    db.products.splice(productIdx, 1);
    
    // Cascading delete items in orders or update order total?
    // Let's remove references or leave them as is, but for clean operations we delete order items referencing this product
    db.orders = db.orders.map(order => ({
      ...order,
      items: order.items.filter(item => item.product_id !== id)
    })).filter(order => order.items.length > 0); // remove orders that become completely empty

    saveDatabase(db);
    res.json({ message: `Product '${deletedProduct.name}' deleted successfully` });
  });

  // --- 2. CUSTOMER MANAGEMENT ---
  app.get("/api/customers", (req: Request, res: Response) => {
    const db = getDatabase();
    res.json(db.customers);
  });

  app.get("/api/customers/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const customer = db.customers.find(c => c.id === id);
    if (!customer) {
       res.status(404).json({ detail: `Customer with ID {id} not found` });
       return;
    }
    res.json(customer);
  });

  app.post("/api/customers", (req: Request, res: Response) => {
    const db = getDatabase();
    const { full_name, email, phone } = req.body;

    if (!full_name || !email) {
       res.status(400).json({ detail: "Missing required fields: full_name, email" });
       return;
    }

    const emailConflict = db.customers.some(c => c.email.toLowerCase() === email.toLowerCase());
    if (emailConflict) {
       res.status(400).json({ detail: `Customer with email '${email}' already exists` });
       return;
    }

    const newCustomer: Customer = {
      id: db.nextIds.customers++,
      full_name,
      email,
      phone
    };

    db.customers.unshift(newCustomer);
    saveDatabase(db);
    res.status(201).json(newCustomer);
  });

  app.delete("/api/customers/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const customerIdx = db.customers.findIndex(c => c.id === id);

    if (customerIdx === -1) {
       res.status(404).json({ detail: `Customer with ID ${id} not found` });
       return;
    }

    const deletedCustomer = db.customers[customerIdx];
    db.customers.splice(customerIdx, 1);

    // Cascading delete details: Orders belonging to this customer are deleted
    db.orders = db.orders.filter(o => o.customer_id !== id);

    saveDatabase(db);
    res.json({ message: `Customer '${deletedCustomer.full_name}' deleted successfully` });
  });

  // --- 3. ORDER MANAGEMENT ---
  app.get("/api/orders", (req: Request, res: Response) => {
    const db = getDatabase();
    
    // Enrich orders for easy client viewing (add products and customer detailed records)
    const enrichedOrders = db.orders.map(order => {
      const customer = db.customers.find(c => c.id === order.customer_id);
      const items = order.items.map(item => {
        const product = db.products.find(p => p.id === item.product_id);
        return {
          ...item,
          product
        };
      });
      return {
        ...order,
        customer,
        items
      };
    });
    
    res.json(enrichedOrders);
  });

  app.get("/api/orders/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const order = db.orders.find(o => o.id === id);

    if (!order) {
       res.status(404).json({ detail: `Order with ID ${id} not found` });
       return;
    }

    const customer = db.customers.find(c => c.id === order.customer_id);
    const items = order.items.map(item => {
      const product = db.products.find(p => p.id === item.product_id);
      return {
        ...item,
        product
      };
    });

    res.json({
      ...order,
      customer,
      items
    });
  });

  app.post("/api/orders", (req: Request, res: Response) => {
    const db = getDatabase();
    const { customer_id, items } = req.body; // items: Array<{product_id: number, quantity: number}>

    if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
       res.status(400).json({ detail: "Invalid order payload. Must include customer_id and non-empty items." });
       return;
    }

    // 1. Check Customer
    const customer = db.customers.find(c => c.id === customer_id);
    if (!customer) {
       res.status(404).json({ detail: `Customer ID ${customer_id} does not exist` });
       return;
    }

    let totalAmount = 0;
    const itemsToCreate: OrderItem[] = [];

    // 2. Validate product existences and sufficient stocks
    for (const item of items) {
      const product = db.products.find(p => p.id === item.product_id);
      if (!product) {
         res.status(404).json({ detail: `Product with ID ${item.product_id} not found` });
         return;
      }

      if (item.quantity <= 0) {
         res.status(400).json({ detail: "Ordered quantity must be greater than zero" });
         return;
      }

      if (product.quantity < item.quantity) {
         res.status(400).json({
          detail: `Insufficient stock for Product '${product.name}' (SKU: {product.sku}). Available: ${product.quantity}, Ordered: ${item.quantity}`
        });
         return;
      }

      totalAmount += product.price * item.quantity;
      itemsToCreate.push({
        id: db.nextIds.orderItems++,
        order_id: -1, // will fill in next
        product_id: item.product_id,
        quantity: item.quantity
      });
    }

    // 3. Deduct stock and commit
    for (const item of items) {
      const product = db.products.find(p => p.id === item.product_id)!;
      product.quantity -= item.quantity;
    }

    // 4. Create Order Record
    const newOrderId = db.nextIds.orders++;
    const finalItems = itemsToCreate.map(it => ({ ...it, order_id: newOrderId }));
    
    const newOrder: Order = {
      id: newOrderId,
      customer_id,
      total_amount: parseFloat(totalAmount.toFixed(2)),
      created_at: new Date().toISOString(),
      items: finalItems
    };

    db.orders.unshift(newOrder);
    saveDatabase(db);

    // Enrich created response
    res.status(201).json({
      ...newOrder,
      customer,
      items: finalItems.map(it => ({
        ...it,
        product: db.products.find(p => p.id === it.product_id)
      }))
    });
  });

  app.delete("/api/orders/:id", (req: Request, res: Response) => {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const orderIdx = db.orders.findIndex(o => o.id === id);

    if (orderIdx === -1) {
       res.status(404).json({ detail: `Order with ID ${id} not found` });
       return;
    }

    const order = db.orders[orderIdx];

    // Restock components
    for (const item of order.items) {
      const product = db.products.find(p => p.id === item.product_id);
      if (product) {
        product.quantity += item.quantity;
      }
    }

    db.orders.splice(orderIdx, 1);
    saveDatabase(db);

    res.json({ message: `Order #${id} was cancelled successfully, and items have been returned to inventory.` });
  });

  // --- 4. DASHBOARD DETAILS ---
  app.get("/api/dashboard/stats", (req: Request, res: Response) => {
    const db = getDatabase();
    const LOW_STOCK_THRESHOLD = 5; // Aligning with professional limits (e.g. less than 5)

    const total_products = db.products.length;
    const total_customers = db.customers.length;
    const total_orders = db.orders.length;
    
    const low_stock_products = db.products.filter(p => p.quantity < LOW_STOCK_THRESHOLD);

    res.json({
      total_products,
      total_customers,
      total_orders,
      low_stock_count: low_stock_products.length,
      low_stock_products
    });
  });

  // =====================================================================
  // Vite Dev Server / Static Hosting Integrations
  // =====================================================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
