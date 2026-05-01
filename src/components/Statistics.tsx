import { useAppStore } from '../stores/appStore';
import { formatCurrency } from '../utils/balance';
import { CATEGORIES } from '../types';

export function Statistics() {
  const { transactions } = useAppStore();

  // 获取本月交易
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  // 计算本月收支
  const monthlyIncome = monthlyTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = monthlyTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  // 按分类统计支出
  const categoryStats = CATEGORIES.map((category) => {
    const amount = monthlyTransactions
      .filter((t) => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);

    return { category, amount };
  })
    .filter((stat) => stat.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const totalExpense = categoryStats.reduce((sum, stat) => sum + stat.amount, 0);

  const handleExport = () => {
    // 生成CSV内容
    const headers = ['日期', '类型', '分类', '金额', '账户', '备注'];
    const rows = monthlyTransactions.map((t) => [
      new Date(t.date).toLocaleDateString('zh-CN'),
      t.type === 'income' ? '收入' : '支出',
      t.category,
      t.amount.toString(),
      t.account_id,
      t.description || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\\n');

    // 下载CSV
    const blob = new Blob([`\\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `SafeSpend_${currentYear}年${currentMonth + 1}月.csv`;
    link.click();
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* 本月统计 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">本月统计</h2>
          <p className="text-sm text-gray-500">
            {currentYear}年{currentMonth + 1}月
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="text-center p-3 bg-primary-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">收入</p>
            <p className="text-lg font-bold text-primary-600">{formatCurrency(monthlyIncome)}</p>
          </div>
          <div className="text-center p-3 bg-danger-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">支出</p>
            <p className="text-lg font-bold text-danger-600">{formatCurrency(monthlyExpense)}</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">结余</p>
            <p className={`text-lg font-bold ${monthlyBalance >= 0 ? 'text-primary-600' : 'text-danger-600'}`}>
              {formatCurrency(monthlyBalance)}
            </p>
          </div>
        </div>

        {/* 支出分类 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">支出分类</h3>
          {categoryStats.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">本月还没有支出记录</p>
          ) : (
            <div className="space-y-2">
              {categoryStats.map((stat) => {
                const percentage = totalExpense > 0 ? (stat.amount / totalExpense) * 100 : 0;
                return (
                  <div key={stat.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-sm font-medium text-gray-900">{stat.category}</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-danger-500 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-sm font-bold text-gray-900">{formatCurrency(stat.amount)}</p>
                      <p className="text-xs text-gray-500">{percentage.toFixed(0)}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 导出按钮 */}
        <button
          onClick={handleExport}
          disabled={monthlyTransactions.length === 0}
          className="w-full mt-6 bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          导出本月数据
        </button>
      </div>
    </div>
  );
}
