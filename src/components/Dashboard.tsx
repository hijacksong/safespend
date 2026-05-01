import { Trash2, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { formatCurrency } from '../utils/balance';

export function Dashboard() {
  const { safeBalance, transactions, accounts, deleteTransaction } = useAppStore();

  if (!safeBalance) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="loading-spinner rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  const { safe_balance, status, total_balance, unpaid_bills, total_reserves } = safeBalance;

  const statusConfig = {
    positive: {
      icon: TrendingUp,
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
      label: '安全',
    },
    warning: {
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      label: '警告',
    },
    negative: {
      icon: TrendingDown,
      color: 'text-danger-600',
      bgColor: 'bg-danger-50',
      label: '超支',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;
  const availablePercent = total_balance > 0 ? Math.max(0, Math.min(100, (safe_balance / total_balance) * 100)) : 0;

  // 最近5笔交易
  const recentTransactions = transactions.slice(0, 5);

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这笔交易吗？')) {
      await deleteTransaction(id);
    }
  };

  return (
    <div className="space-y-4">
      {/* 安全余额卡片 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-700">💰 安全可花费余额</h2>
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bgColor} ${config.color}`}>
            <Icon className="w-3.5 h-3.5" />
            {config.label}
          </span>
        </div>

        <div className="text-center mb-6">
          <div className={`text-5xl font-bold ${config.color} mb-2`}>
            {formatCurrency(safe_balance)}
          </div>
          <p className="text-sm text-gray-500">扣除账单和预留后，真正可花的钱</p>
        </div>

        {/* 4个关键指标 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">总余额</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(total_balance)}</p>
          </div>
          <div className="text-center p-3 bg-danger-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">月度账单</p>
            <p className="text-lg font-bold text-danger-600">{formatCurrency(unpaid_bills)}</p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">预留金额</p>
            <p className="text-lg font-bold text-blue-600">{formatCurrency(total_reserves)}</p>
          </div>
          <div className="text-center p-3 bg-primary-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">可用比例</p>
            <p className="text-lg font-bold text-primary-600">{Math.round(availablePercent)}%</p>
          </div>
        </div>
      </div>

      {/* 最近交易 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-700 mb-4">最近交易</h3>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">还没有交易记录</p>
            <p className="text-xs text-gray-400 mt-1">点击下方"记一笔"开始记账</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((transaction) => {
              const account = accounts.find(a => a.id === transaction.account_id);
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors group"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">
                        {transaction.description || transaction.category}
                      </span>
                      <span className="text-xs text-gray-400">·</span>
                      <span className="text-xs text-gray-500">{transaction.category}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {account?.name} · {new Date(transaction.date).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-base font-semibold ${transaction.type === 'income' ? 'text-primary-600' : 'text-danger-600'}`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </span>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-danger-600 hover:bg-danger-50 rounded transition-all"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {transactions.length > 5 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              还有 {transactions.length - 5} 笔交易，前往"统计"查看全部
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
