# FFmpeg Visual Tool - Frontend

前端项目基于 React + TypeScript + Vite 构建。

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

## 项目结构

```
src/
├── components/          # React 组件
│   ├── layout/         # 布局组件
│   ├── timeline/       # 时间线组件
│   └── module-library/ # 模块库组件
├── store/              # 状态管理（Zustand）
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
└── App.tsx              # 根组件
```

## 技术栈

- React 18
- TypeScript
- Vite
- Zustand (状态管理)
- React DnD (拖拽)

