// 账户类型
export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'cash';
  balance: number;
  currency: string;
  created_at: number;
  updated_at: number;
}

// 交易类型
export interface Transaction {
  id: string;
  account_id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: number;
  created_at: number;
}

// 安全余额计算结果
export interface SafeBalance {
  total_balance: number;
  unpaid_bills: number;
  total_reserves: number;
  safe_balance: number;
  status: 'positive' | 'warning' | 'negative';
}

// 设置项
export interface Settings {
  monthly_bills: number;
  reserve_amount: number;
}

// 交易分类
export const CATEGORIES = [
  '食品',
  '交通',
  '住房',
  '娱乐',
  '医疗',
  '教育',
  '购物',
  '其他',
] as const;

export type Category = typeof CATEGORIES[number];
