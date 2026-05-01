import { useState } from 'react';
import { Wallet, CreditCard, PiggyBank, Banknote, Plus } from 'lucide-react';
import { useAppStore } from '../stores/appStore';
import { formatCurrency } from '../utils/balance';

export function Accounts() {
  const { accounts, addAccount } = useAppStore();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'checking' as 'checking' | 'savings' | 'credit' | 'cash',
    balance: '',
  });

  const accountIcons = {
    checking: { Icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50' },
    savings: { Icon: PiggyBank, color: 'text-green-600', bg: 'bg-green-50' },
    credit: { Icon: CreditCard, color: 'text-purple-600', bg: 'bg-purple-50' },
    cash: { Icon: Banknote, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  };

  const accountLabels = {
    checking: '支票账户',
    savings: '储蓄账户',
    credit: '信用卡',
    cash: '现金',
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const balance = parseFloat(formData.balance);
    if (isNaN(balance)) {
      alert('请输入有效的余额');
      return;
    }

    try {
      await addAccount({
        name: formData.name,
        type: formData.type,
        balance,
        currency: 'CNY',
      });
      setFormData({ name: '', type: 'checking', balance: '' });
      setIsAdding(false);
      alert('账户添加成功！');
    } catch (error) {
      console.error('添加账户失败:', error);
      alert('添加失败，请重试');
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* 账户列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">我的账户</h2>
          <div className="text-right">
            <p className="text-xs text-gray-500">总计</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(totalBalance)}</p>
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500 mb-2">还没有账户</p>
            <p className="text-xs text-gray-400">点击下方按钮添加第一个账户</p>
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((account) => {
              const { Icon, color, bg } = accountIcons[account.type];
              return (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{account.name}</p>
                      <p className="text-xs text-gray-500">{accountLabels[account.type]}</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(account.balance)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 添加账户 */}
      {!isAdding ? (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full bg-white border-2 border-dashed border-gray-300 rounded-xl p-4 text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">添加账户</span>
        </button>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">添加账户</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">账户名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="例如：工商银行"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">账户类型</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {Object.entries(accountLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">当前余额</label>
              <input
                type="number"
                step="0.01"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 bg-primary-600 text-white py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                添加
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
