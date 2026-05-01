import { useState } from 'react';
import { useAppStore } from '../stores/appStore';

export function Settings() {
  const { settings, updateSettings } = useAppStore();
  const [formData, setFormData] = useState({
    monthly_bills: settings.monthly_bills.toString(),
    reserve_amount: settings.reserve_amount.toString(),
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const monthlyBills = parseFloat(formData.monthly_bills);
    const reserveAmount = parseFloat(formData.reserve_amount);

    if (isNaN(monthlyBills) || monthlyBills < 0) {
      alert('请输入有效的月度账单金额');
      return;
    }

    if (isNaN(reserveAmount) || reserveAmount < 0) {
      alert('请输入有效的预留金额');
      return;
    }

    setIsSaving(true);
    try {
      await updateSettings({
        monthly_bills: monthlyBills,
        reserve_amount: reserveAmount,
      });
      alert('设置保存成功！');
    } catch (error) {
      console.error('保存设置失败:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('确定要清空所有数据吗？此操作不可恢复！')) {
      return;
    }

    if (!confirm('再次确认：真的要删除所有账户、交易和设置吗？')) {
      return;
    }

    try {
      const { getDatabase } = await import('../utils/database');
      const db = getDatabase();

      await db.execute('DELETE FROM transactions');
      await db.execute('DELETE FROM accounts');
      await db.execute('UPDATE settings SET value = "0" WHERE key = "monthly_bills"');
      await db.execute('UPDATE settings SET value = "0" WHERE key = "reserve_amount"');

      alert('数据已清空，请刷新页面');
      window.location.reload();
    } catch (error) {
      console.error('清空数据失败:', error);
      alert('清空失败，请重试');
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">设置</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 账单设置 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">账单设置</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                每月账单总额
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monthly_bills}
                  onChange={(e) => setFormData({ ...formData, monthly_bills: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0.00"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                设置每月固定账单总额（如房租、水电费等）
              </p>
            </div>
          </div>

          {/* 预留设置 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">预留设置</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                预留金额
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.reserve_amount}
                  onChange={(e) => setFormData({ ...formData, reserve_amount: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0.00"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                设置需要预留的金额（如紧急基金、储蓄目标等）
              </p>
            </div>
          </div>

          {/* 保存按钮 */}
          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? '保存中...' : '保存设置'}
          </button>
        </form>

        {/* 数据管理 */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">数据管理</h3>
          <button
            onClick={handleClearData}
            className="w-full bg-danger-600 text-white py-3 rounded-lg font-medium hover:bg-danger-700 active:scale-95 transition-all"
          >
            清空所有数据
          </button>
          <p className="text-xs text-gray-500 mt-2 text-center">
            ⚠️ 此操作将删除所有账户、交易和设置，不可恢复
          </p>
        </div>

        {/* 关于 */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-600">SafeSpend v2.0</p>
          <p className="text-xs text-gray-400 mt-1">隐私优先的财务管理工具</p>
          <p className="text-xs text-gray-400 mt-1">数据100%本地存储</p>
        </div>
      </div>
    </div>
  );
}
