import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

const db = new Database('pos.db');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mobileNumber TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    loyaltyPoints INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    warrantyMonths INTEGER DEFAULT 0,
    stock INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerId INTEGER,
    totalAmount REAL NOT NULL,
    type TEXT NOT NULL,
    categoryId INTEGER,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customerId) REFERENCES customers(id),
    FOREIGN KEY(categoryId) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    isDefault INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transaction_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transactionId INTEGER,
    productId INTEGER,
    quantity INTEGER NOT NULL,
    priceAtPurchase REAL NOT NULL,
    warrantyEndDate TEXT,
    FOREIGN KEY(transactionId) REFERENCES transactions(id),
    FOREIGN KEY(productId) REFERENCES products(id)
  );
`);

// Seed products if empty
const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare('INSERT INTO products (name, price, warrantyMonths, stock) VALUES (?, ?, ?, ?)');
  insertProduct.run('Wireless Mouse', 1299.00, 12, 50);
  insertProduct.run('Mechanical Keyboard', 4499.00, 24, 30);
  insertProduct.run('27-inch Monitor', 9999.00, 36, 15);
  insertProduct.run('USB-C Hub', 2250.00, 6, 100);
}

// Seed categories if empty
const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
if (categoryCount.count === 0) {
  const insertCategory = db.prepare('INSERT INTO categories (name, isDefault) VALUES (?, ?)');
  const defaults = ['Consumer Electronics', 'Home Appliances', 'Vehicles', 'Clothing & Footwear'];
  defaults.forEach(name => insertCategory.run(name, 1));
}

app.use(express.json());

// --- API Routes ---

// Customers
app.get('/api/customers', (req, res) => {
  const customers = db.prepare('SELECT * FROM customers ORDER BY createdAt DESC').all();
  res.json(customers);
});

app.get('/api/customers/search', (req, res) => {
  const { mobile } = req.query;
  const customer = db.prepare('SELECT * FROM customers WHERE mobileNumber = ?').get(mobile);
  if (customer) {
    res.json(customer);
  } else {
    res.status(404).json({ error: 'Customer not found' });
  }
});

app.post('/api/customers', (req, res) => {
  const { mobileNumber, name } = req.body;
  try {
    const info = db.prepare('INSERT INTO customers (mobileNumber, name) VALUES (?, ?)').run(mobileNumber, name);
    const newCustomer = db.prepare('SELECT * FROM customers WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(400).json({ error: 'Mobile number might already exist' });
  }
});

app.get('/api/customers/:id/history', (req, res) => {
  const transactions = db.prepare('SELECT * FROM transactions WHERE customerId = ? ORDER BY createdAt DESC').all(req.params.id);
  const history = transactions.map((t: any) => {
    const items = db.prepare(`
      SELECT ti.*, p.name as productName 
      FROM transaction_items ti 
      JOIN products p ON ti.productId = p.id 
      WHERE ti.transactionId = ?
    `).all(t.id);
    return { ...t, items };
  });
  res.json(history);
});

// Products
app.get('/api/products', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY name ASC').all();
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const { name, price, warrantyMonths, stock } = req.body;
  const info = db.prepare('INSERT INTO products (name, price, warrantyMonths, stock) VALUES (?, ?, ?, ?)').run(name, price, warrantyMonths, stock);
  res.json({ id: info.lastInsertRowid, name, price, warrantyMonths, stock });
});

// Checkout
app.post('/api/checkout', (req, res) => {
  const { customerId, items, usePoints } = req.body;
  
  const transaction = db.transaction(() => {
    let totalAmount = 0;
    
    // Calculate total
    for (const item of items) {
      totalAmount += item.price * item.quantity;
    }

    // Deduct points value (e.g., 1 point = $1)
    const discount = usePoints ? usePoints : 0;
    const finalAmount = Math.max(0, totalAmount - discount);

    // Insert transaction
    const txInfo = db.prepare('INSERT INTO transactions (customerId, totalAmount, type) VALUES (?, ?, ?)').run(customerId || null, finalAmount, 'PURCHASE');
    const transactionId = txInfo.lastInsertRowid;

    // Insert items and update stock
    const insertItem = db.prepare('INSERT INTO transaction_items (transactionId, productId, quantity, priceAtPurchase, warrantyEndDate) VALUES (?, ?, ?, ?, date(\'now\', "+" || ? || " months"))');
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const item of items) {
      insertItem.run(transactionId, item.productId, item.quantity, item.price, item.warrantyMonths);
      updateStock.run(item.quantity, item.productId);
    }

    // Update customer points
    if (customerId) {
      // Earn 1 point per ₱200 spent
      const pointsEarned = Math.floor(finalAmount / 200);
      db.prepare('UPDATE customers SET loyaltyPoints = loyaltyPoints - ? + ? WHERE id = ?').run(discount, pointsEarned, customerId);
    }

    return transactionId;
  });

  try {
    const txId = transaction();
    res.json({ success: true, transactionId: txId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// Categories
app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY isDefault DESC, name ASC').all();
  res.json(categories);
});

app.post('/api/categories', (req, res) => {
  const { name } = req.body;
  try {
    const info = db.prepare('INSERT INTO categories (name, isDefault) VALUES (?, 0)').run(name);
    res.json({ id: info.lastInsertRowid, name, isDefault: 0 });
  } catch (error) {
    res.status(400).json({ error: 'Category already exists' });
  }
});

app.patch('/api/transactions/:id/category', (req, res) => {
  const { categoryId } = req.body;
  try {
    db.prepare('UPDATE transactions SET categoryId = ? WHERE id = ?').run(categoryId, req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Promotions
app.post('/api/promotions/send', (req, res) => {
  const { message, target } = req.body;
  // In a real app, this would integrate with Twilio or similar SMS gateway
  console.log(`Sending SMS: "${message}" to ${target}`);
  res.json({ success: true, message: 'Promotions sent successfully!' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
