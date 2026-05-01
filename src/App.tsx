import { useEffect, useState } from 'react';
import { useAppStore } from './stores/appStore';
import { initDatabase } from './utils/database';
import { Dashboard } from './components/Dashboard';
import { QuickAdd } from './components/QuickAdd';
import { Accounts } from './components/Accounts';
import { Statistics } from './components/Statistics';
import { Settings } from './components/Settings';
import { Home, Plus, Wallet, BarChart3, SettingsIcon, Sparkles } from 'lucide-react';
import './index.css';

type Tab = 'dashboard' | 'add' | 'accounts' | 'statistics' | 'settings';

function App() {
  const { initialize, isLoading } = useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  useEffect(() => {
    const init = async () => {
      try {
        await initDatabase();
        await initialize();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };
    init();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="loading-spinner rounded-full h-16 w-16 border-4 border-gray-200 border-t-primary-600 mx-auto mb-4"></div>
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary-600" />
          </div>
          <p className="text-gray-600 font-medium">加载中...</p>
          <p className="text-sm text-gray-400 mt-2">正在初始化数据库</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard' as Tab, label: '首页', icon: Home },
    { id: 'add' as Tab, label: '记一笔', icon: Plus },
    { id: 'accounts' as Tab, label: '账户', icon: Wallet },
    { id: 'statistics' as Tab, label: '统计', icon: BarChart3 },
    { id: 'settings' as Tab, label: '设置', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* 头部 */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40 backdrop-blur-sm bg-white/95">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                SafeSpend
              </h1>
              <p className="text-xs text-gray-500">隐私优先的财务管理工具</p>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 pb-24">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'add' && <QuickAdd />}
        {activeTab === 'accounts' && <Accounts />}
        {activeTab === 'statistics' && <Statistics />}
        {activeTab === 'settings' && <Settings />}
      </main>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-2xl mx-auto px-4">
          <div className="grid grid-cols-5 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center py-3 transition-colors ${
                    isActive
                      ? 'text-primary-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className={`w-6 h-6 mb-1 ${isActive ? 'scale-110' : ''} transition-transform`} />
                  <span className={`text-xs ${isActive ? 'font-semibold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default App;
