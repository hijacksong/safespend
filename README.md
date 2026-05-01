# SafeSpend

> 隐私优先的个人财务管理工具 - 100%本地存储，零云同步

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)

## 💡 核心理念

大多数财务工具告诉你"花了多少钱"，但 SafeSpend 告诉你**"还能花多少钱"**。

**安全可花费余额 = 总余额 - 月度账单 - 预留金额**

这个简单的公式帮助你避免超支，让财务规划更清晰。

## ✨ 特性

- 🔒 **100%本地存储** - 数据永不上传，完全掌控隐私
- 🎯 **聚焦核心** - 不是功能大全，只做最重要的事
- ⚡ **极简设计** - 5个页面，零学习成本
- 📊 **前瞻性** - 关注"还能花多少"而非"已经花了多少"
- 💾 **数据导出** - 支持CSV格式，随时导出数据

## 🚀 快速开始

### 安装

#### 从源码构建

```bash
# 克隆仓库
git clone https://github.com/yourusername/safespend.git
cd safespend

# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 构建生产版本
npm run tauri build
```

### 系统要求

- Node.js 18+
- Rust 1.70+
- 操作系统：Windows 10+, macOS 10.15+, Linux

## 📖 使用指南

### 1. 首次使用

1. **添加账户** - 点击"账户"标签，添加你的银行账户、信用卡等
2. **设置账单** - 点击"设置"，输入每月固定账单总额（房租、水电等）
3. **设置预留** - 输入需要预留的金额（紧急基金、储蓄目标等）
4. **开始记账** - 点击"记一笔"，记录每笔收支

### 2. 核心功能

#### 首页 - 一目了然
- 大字显示安全可花费余额
- 4个关键指标：总余额、月度账单、预留金额、可用比例
- 最近5笔交易，快速删除

#### 记一笔 - 极简记账
- 收入/支出切换
- 大字金额输入
- 8个预设分类
- 可选备注

#### 账户 - 简单管理
- 查看所有账户余额
- 添加新账户
- 显示总计

#### 统计 - 本月数据
- 本月收入、支出、结余
- 支出分类占比
- 导出CSV数据

#### 设置 - 核心配置
- 月度账单总额
- 预留金额
- 清空数据

## 🏗️ 技术栈

- **前端**: React 19 + TypeScript + Tailwind CSS
- **状态管理**: Zustand
- **桌面框架**: Tauri 2.0
- **数据库**: SQLite (本地)
- **构建工具**: Vite

## 📁 项目结构

```
safespend/
├── src/
│   ├── components/          # UI组件
│   │   ├── Dashboard.tsx    # 主屏幕
│   │   ├── QuickAdd.tsx     # 快速记账
│   │   ├── Accounts.tsx     # 账户管理
│   │   ├── Statistics.tsx   # 统计页面
│   │   └── Settings.tsx     # 设置页面
│   ├── stores/
│   │   └── appStore.ts      # Zustand状态管理
│   ├── utils/
│   │   ├── database.ts      # SQLite数据库
│   │   └── balance.ts       # 安全余额计算
│   ├── types/
│   │   └── index.ts         # TypeScript类型定义
│   ├── App.tsx              # 主应用
│   └── index.css            # 全局样式
├── src-tauri/               # Tauri后端
└── README.md
```

## 🤝 贡献指南

欢迎贡献！但请注意：

### 设计原则

1. **极简主义** - 不添加非核心功能
2. **隐私优先** - 不添加任何云同步、数据上传功能
3. **零学习成本** - 新功能必须直观易懂

### 如何贡献

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 欢迎的贡献

- 🐛 Bug修复
- 📝 文档改进
- 🌍 多语言支持
- 🎨 UI/UX优化
- ⚡ 性能优化

### 不接受的贡献

- ❌ 云同步功能
- ❌ 用户账号系统
- ❌ 复杂的图表和报表
- ❌ 过度的功能堆砌

## 🐛 已知问题

- [ ] 首次启动可能较慢
- [ ] 暂不支持数据备份恢复
- [ ] 删除交易无法撤销
- [ ] 暂不支持多币种

## 🗺️ 路线图

### v2.1 (计划中)
- [ ] 数据备份/恢复功能
- [ ] 交易搜索功能
- [ ] 更多交易分类
- [ ] 深色模式

### v2.2 (考虑中)
- [ ] 多币种支持
- [ ] 预算功能
- [ ] 更详细的统计图表

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

本项目基于真实用户反馈设计：
- [FinTech Pain Points (2026)](https://reddinbox.com/pain-points/fintech)
- [Reddit用户调研](https://nomusica.com/reddit-analysis-reveals-what-users-really-want-from-new-apps-and-saas-tools-in-2026/)

感谢所有提供反馈的用户。

## 💬 联系方式

- 问题反馈：[GitHub Issues](https://github.com/yourusername/safespend/issues)
- 讨论交流：[GitHub Discussions](https://github.com/yourusername/safespend/discussions)

---

**注意**: SafeSpend 是个人项目，不提供任何担保。请定期备份数据。
