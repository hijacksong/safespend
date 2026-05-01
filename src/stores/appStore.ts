import { create } from 'zustand';
import type { Account, Transaction, SafeBalance, Settings } from '../types';
import { getDatabase, generateId } from '../utils/database';
import { calculateSafeBalance } from '../utils/balance';

interface AppState {
  // 数据
  accounts: Account[];
  transactions: Transaction[];
  settings: Settings;
  safeBalance: SafeBalance | null;

  // 加载状态
  isLoading: boolean;

  // Actions - 账户
  loadAccounts: () => Promise<void>;
  addAccount: (account: Omit<Account, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;

  // Actions - 交易
  loadTransactions: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'created_at'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  // Actions - 设置
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;

  // Actions - 安全余额
  refreshSafeBalance: () => Promise<void>;

  // 初始化
  initialize: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  accounts: [],
  transactions: [],
  settings: { monthly_bills: 0, reserve_amount: 0 },
  safeBalance: null,
  isLoading: false,

  // 加载账户
  loadAccounts: async () => {
    const db = getDatabase();
    const accounts = await db.select<Account[]>('SELECT * FROM accounts ORDER BY created_at DESC');
    set({ accounts });
  },

  // 添加账户
  addAccount: async (account) => {
    const db = getDatabase();
    const now = Date.now();
    const newAccount: Account = {
      ...account,
      id: generateId(),
      created_at: now,
      updated_at: now,
    };

    await db.execute(
      'INSERT INTO accounts (id, name, type, balance, currency, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newAccount.id, newAccount.name, newAccount.type, newAccount.balance, newAccount.currency, newAccount.created_at, newAccount.updated_at]
    );

    await get().loadAccounts();
    await get().refreshSafeBalance();
  },

  // 删除账户
  deleteAccount: async (id) => {
    const db = getDatabase();
    await db.execute('DELETE FROM accounts WHERE id = ?', [id]);
    await get().loadAccounts();
    await get().refreshSafeBalance();
  },

  // 加载交易
  loadTransactions: async () => {
    const db = getDatabase();
    const transactions = await db.select<Transaction[]>('SELECT * FROM transactions ORDER BY date DESC, created_at DESC');
    set({ transactions });
  },

  // 添加交易
  addTransaction: async (transaction) => {
    const db = getDatabase();
    const now = Date.now();
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      created_at: now,
    };

    // 插入交易记录
    await db.execute(
      'INSERT INTO transactions (id, account_id, amount, type, category, description, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        newTransaction.id,
        newTransaction.account_id,
        newTransaction.amount,
        newTransaction.type,
        newTransaction.category,
        newTransaction.description || '',
        newTransaction.date,
        newTransaction.created_at,
      ]
    );

    // 更新账户余额
    const account = get().accounts.find(a => a.id === transaction.account_id);
    if (account) {
      const newBalance = transaction.type === 'income'
        ? account.balance + transaction.amount
        : account.balance - transaction.amount;

      await db.execute(
        'UPDATE accounts SET balance = ?, updated_at = ? WHERE id = ?',
        [newBalance, now, account.id]
      );
    }

    await get().loadTransactions();
    await get().loadAccounts();
    await get().refreshSafeBalance();
  },

  // 删除交易
  deleteTransaction: async (id) => {
    const db = getDatabase();
    const transaction = get().transactions.find(t => t.id === id);
    if (!transaction) return;

    // 恢复账户余额
    const account = get().accounts.find(a => a.id === transaction.account_id);
    if (account) {
      const newBalance = transaction.type === 'income'
        ? account.balance - transaction.amount
        : account.balance + transaction.amount;

      await db.execute(
        'UPDATE accounts SET balance = ?, updated_at = ? WHERE id = ?',
        [newBalance, Date.now(), account.id]
      );
    }

    // 删除交易
    await db.execute('DELETE FROM transactions WHERE id = ?', [id]);

    await get().loadTransactions();
    await get().loadAccounts();
    await get().refreshSafeBalance();
  },

  // 加载设置
  loadSettings: async () => {
    const db = getDatabase();
    const billsSetting = await db.select<{ value: string }[]>(
      'SELECT value FROM settings WHERE key = ?',
      ['monthly_bills']
    );
    const reserveSetting = await db.select<{ value: string }[]>(
      'SELECT value FROM settings WHERE key = ?',
      ['reserve_amount']
    );

    set({
      settings: {
        monthly_bills: billsSetting.length > 0 ? parseFloat(billsSetting[0].value) : 0,
        reserve_amount: reserveSetting.length > 0 ? parseFloat(reserveSetting[0].value) : 0,
      },
    });
  },

  // 更新设置
  updateSettings: async (settings) => {
    const db = getDatabase();
    const currentSettings = get().settings;
    const newSettings = { ...currentSettings, ...settings };

    if (settings.monthly_bills !== undefined) {
      await db.execute(
        'UPDATE settings SET value = ? WHERE key = ?',
        [settings.monthly_bills.toString(), 'monthly_bills']
      );
    }

    if (settings.reserve_amount !== undefined) {
      await db.execute(
        'UPDATE settings SET value = ? WHERE key = ?',
        [settings.reserve_amount.toString(), 'reserve_amount']
      );
    }

    set({ settings: newSettings });
    await get().refreshSafeBalance();
  },

  // 刷新安全余额
  refreshSafeBalance: async () => {
    const safeBalance = await calculateSafeBalance();
    set({ safeBalance });
  },

  // 初始化
  initialize: async () => {
    set({ isLoading: true });
    try {
      await get().loadAccounts();
      await get().loadTransactions();
      await get().loadSettings();
      await get().refreshSafeBalance();
    } catch (error) {
      console.error('Failed to initialize app:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
