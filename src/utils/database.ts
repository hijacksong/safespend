import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

// 初始化数据库
export async function initDatabase(): Promise<void> {
  if (db) return;

  // 创建或打开 SQLite 数据库
  db = await Database.load('sqlite:safespend.db');

  // 创建表结构
  await db.execute(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      balance REAL NOT NULL,
      currency TEXT DEFAULT 'CNY',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL,
      category TEXT,
      description TEXT,
      date INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
    )
  `);

  // 创建设置表
  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // 初始化默认设置
  await db.execute(`
    INSERT OR IGNORE INTO settings (key, value) VALUES ('monthly_bills', '0')
  `);
  await db.execute(`
    INSERT OR IGNORE INTO settings (key, value) VALUES ('reserve_amount', '0')
  `);

  console.log('✅ Database initialized');
}

// 获取数据库实例
export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// 生成唯一ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
