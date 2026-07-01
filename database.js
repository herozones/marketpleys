import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ulanish
const dbPath = path.resolve(__dirname, 'aura.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Ma'lumotlar bazasiga ulanishda xato:", err.message);
  } else {
    console.log("SQLite bazasiga muvaffaqiyatli ulandi.");
  }
});

// Jadvallarni yaratish
const initDB = () => {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Orders table
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      total INTEGER NOT NULL,
      status TEXT DEFAULT 'Kutilmoqda',
      address TEXT,
      items TEXT, 
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // Dastlabki mahsulotlarni qo'shish (Seed)
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
      if (row && row.count === 0) {
        console.log("Baza bo'sh. Dastlabki mahsulotlar qo'shilmoqda...");
        const stmt = db.prepare("INSERT INTO products (name, price, category, image) VALUES (?, ?, ?, ?)");
        
        const initialProducts = [
          { name: 'Kuzgi Kurtka', price: 450000, category: 'Kiyim', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
          { name: 'Krossovka Nike', price: 280000, category: 'Kiyim', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
          { name: 'Smart Soat X10', price: 320000, category: 'Texnika', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
          { name: 'Chanel Parfyum', price: 850000, category: 'Parfyum', image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
          { name: 'Quyosh ko\'zoynagi', price: 120000, category: 'Aksessuar', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' }
        ];

        initialProducts.forEach(p => {
          stmt.run(p.name, p.price, p.category, p.image);
        });
        stmt.finalize();
      }
    });
  });
};

initDB();

// Helper funksiyalar (Promise based wrapper for sqlite)
export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export default db;
