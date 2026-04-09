import * as SQLite from "expo-sqlite";
import { Category, Transaction, SavingsPlan } from "../types";

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync("crese.db");
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = await getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'both'
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      note TEXT DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS savings_plan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      daily_amount REAL NOT NULL,
      duration_days INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      target_amount REAL NOT NULL
    );
  `);

  await seedDefaultCategories(database);
}

async function seedDefaultCategories(
  database: SQLite.SQLiteDatabase
): Promise<void> {
  const existing = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM categories"
  );
  if (existing && existing.count > 0) return;

  const defaults: Omit<Category, "id">[] = [
    { name: "Comida", icon: "🍔", color: "#FF6B6B", type: "expense" },
    { name: "Transporte", icon: "🚌", color: "#4ECDC4", type: "expense" },
    { name: "Salud", icon: "💊", color: "#45B7D1", type: "expense" },
    { name: "Entretenimiento", icon: "🎮", color: "#96CEB4", type: "expense" },
    { name: "Ropa", icon: "👕", color: "#FFEAA7", type: "expense" },
    { name: "Hogar", icon: "🏠", color: "#DDA0DD", type: "expense" },
    { name: "Educación", icon: "📚", color: "#98D8C8", type: "expense" },
    { name: "Otros gastos", icon: "💸", color: "#F0A500", type: "expense" },
    { name: "Salario", icon: "💼", color: "#2ECC71", type: "income" },
    { name: "Freelance", icon: "💻", color: "#3498DB", type: "income" },
    { name: "Inversión", icon: "📈", color: "#9B59B6", type: "income" },
    { name: "Otros ingresos", icon: "💰", color: "#1ABC9C", type: "income" },
  ];

  for (const cat of defaults) {
    await database.runAsync(
      "INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)",
      [cat.name, cat.icon, cat.color, cat.type]
    );
  }
}

// ─── Transactions ────────────────────────────────────────────────────────────

export async function getRecentTransactions(limit = 20): Promise<Transaction[]> {
  const database = await getDatabase();
  return database.getAllAsync<Transaction>(
    `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     ORDER BY t.date DESC, t.created_at DESC
     LIMIT ?`,
    [limit]
  );
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const database = await getDatabase();
  return database.getAllAsync<Transaction>(
    `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     ORDER BY t.date DESC, t.created_at DESC`
  );
}

export async function getTransactionsByMonth(
  year: number,
  month: number
): Promise<Transaction[]> {
  const database = await getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  return database.getAllAsync<Transaction>(
    `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE strftime('%Y-%m', t.date) = ?
     ORDER BY t.date DESC`,
    [monthStr]
  );
}

export async function addTransaction(
  data: Omit<Transaction, "id" | "created_at" | "category_name" | "category_icon" | "category_color">
): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    "INSERT INTO transactions (type, amount, category_id, note, date) VALUES (?, ?, ?, ?, ?)",
    [data.type, data.amount, data.category_id, data.note, data.date]
  );
  return result.lastInsertRowId;
}

export async function updateTransaction(
  id: number,
  data: Omit<Transaction, "id" | "created_at" | "category_name" | "category_icon" | "category_color">
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE transactions SET type = ?, amount = ?, category_id = ?, note = ?, date = ? WHERE id = ?",
    [data.type, data.amount, data.category_id, data.note ?? "", data.date, id]
  );
}

export async function getTransactionById(id: number): Promise<Transaction | null> {
  const database = await getDatabase();
  return database.getFirstAsync<Transaction>(
    `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE t.id = ?`,
    [id]
  );
}

export async function deleteTransaction(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM transactions WHERE id = ?", [id]);
}

export async function getBalance(): Promise<{ income: number; expense: number; balance: number }> {
  const database = await getDatabase();
  const income = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income'"
  );
  const expense = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense'"
  );
  const i = income?.total ?? 0;
  const e = expense?.total ?? 0;
  return { income: i, expense: e, balance: i - e };
}

export async function getMonthlyBalance(
  year: number,
  month: number
): Promise<{ income: number; expense: number; balance: number }> {
  const database = await getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  const income = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income' AND strftime('%Y-%m', date) = ?",
    [monthStr]
  );
  const expense = await database.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense' AND strftime('%Y-%m', date) = ?",
    [monthStr]
  );
  const i = income?.total ?? 0;
  const e = expense?.total ?? 0;
  return { income: i, expense: e, balance: i - e };
}

export async function getCategoryStats(
  year: number,
  month: number
): Promise<{ category_id: number; name: string; icon: string; color: string; total: number; type: string }[]> {
  const database = await getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  return database.getAllAsync(
    `SELECT t.category_id, c.name, c.icon, c.color, SUM(t.amount) as total, t.type
     FROM transactions t
     LEFT JOIN categories c ON t.category_id = c.id
     WHERE strftime('%Y-%m', t.date) = ?
     GROUP BY t.category_id, t.type
     ORDER BY total DESC`,
    [monthStr]
  );
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const database = await getDatabase();
  return database.getAllAsync<Category>(
    "SELECT * FROM categories ORDER BY type, name"
  );
}

export async function addCategory(data: Omit<Category, "id">): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    "INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)",
    [data.name, data.icon, data.color, data.type]
  );
  return result.lastInsertRowId;
}

export async function getTransactionCountByCategory(categoryId: number): Promise<number> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM transactions WHERE category_id = ?",
    [categoryId]
  );
  return result?.count ?? 0;
}

export async function deleteCategory(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM categories WHERE id = ?", [id]);
}

// ─── Savings Plans ───────────────────────────────────────────────────────────

export async function getSavingsPlans(): Promise<SavingsPlan[]> {
  const database = await getDatabase();
  return database.getAllAsync<SavingsPlan>(
    "SELECT * FROM savings_plan ORDER BY start_date DESC"
  );
}

export async function addSavingsPlan(data: Omit<SavingsPlan, "id">): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    "INSERT INTO savings_plan (daily_amount, duration_days, start_date, target_amount) VALUES (?, ?, ?, ?)",
    [data.daily_amount, data.duration_days, data.start_date, data.target_amount]
  );
  return result.lastInsertRowId;
}

export async function deleteSavingsPlan(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("DELETE FROM savings_plan WHERE id = ?", [id]);
}
