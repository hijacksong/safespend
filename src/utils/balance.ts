import { getDatabase } from './database';
import type { SafeBalance, Account } from '../types';

/**
 * 计算安全余额
 * 公式: 总余额 - 月度账单 - 预留金额 = 安全可花费余额
 */
export async function calculateSafeBalance(): Promise<SafeBalance> {
  const db = getDatabase();

  // 1. 获取所有账户总余额
  const accounts = await db.select<Account[]>('SELECT * FROM accounts');
  const total_balance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  // 2. 从设置中获取月度账单总额
  const billsSetting = await db.select<{ value: string }[]>(
    'SELECT value FROM settings WHERE key = ?',
    ['monthly_bills']
  );
  const unpaid_bills = billsSetting.length > 0 ? parseFloat(billsSetting[0].value) : 0;

  // 3. 从设置中获取预留金额
  const reserveSetting = await db.select<{ value: string }[]>(
    'SELECT value FROM settings WHERE key = ?',
    ['reserve_amount']
  );
  const total_reserves = reserveSetting.length > 0 ? parseFloat(reserveSetting[0].value) : 0;

  // 4. 计算安全余额
  const safe_balance = total_balance - unpaid_bills - total_reserves;

  // 5. 确定状态
  let status: 'positive' | 'warning' | 'negative';
  if (safe_balance < 0) {
    status = 'negative';
  } else if (safe_balance < total_balance * 0.2) {
    // 如果安全余额低于总余额的20%，显示警告
    status = 'warning';
  } else {
    status = 'positive';
  }

  return {
    total_balance,
    unpaid_bills,
    total_reserves,
    safe_balance,
    status,
  };
}

/**
 * 格式化货币显示
 */
export function formatCurrency(amount: number, currency: string = 'CNY'): string {
  const formatter = new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  });
  return formatter.format(amount);
}
