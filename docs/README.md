# 项目文档总览

本文档集提供了基于 Python + FFmpeg 的可视化网页工具的完整架构设计文档，供工程团队作为开发依据。

---

## 文档结构

### 1. [架构蓝图](./01-architecture-blueprint.md)
- 整体架构设计
- 技术栈选型
- 架构分层
- 核心模块划分
- 数据流架构
- 关键技术决策
- 扩展性设计

### 2. [项目目录结构](./02-directory-structure.md)
- 完整目录树
- 前端目录说明
- 后端目录说明
- 设计原则

### 3. [关键组件清单与职责](./03-component-inventory.md)
- 前端组件清单（10个核心组件）
  - TimelineCanvas、TimelineRuler、TimelineTrack、TimelineModule
  - PropertyPanel、AssetLibrary、CombinationPanel、PreviewWindow
  - DragDropManager、TimelineEngine
- 后端组件清单（6个核心组件）
  - TimelineEngine、CombinationGenerator、FFmpegCommandBuilder
  - AssetManager、RenderService、ProjectService
- 组件交互图

### 4. [Timeline 引擎内部数据流](./04-timeline-engine-flow.md)
- 状态模型
- 事件流（模块添加、移动、跨轨道、吸附、属性修改）
- 状态更新机制
- 渲染更新流程
- 性能优化策略
- 错误处理流程

### 5. [TypeScript / Python 核心数据模型接口](./05-data-models.md)
- TypeScript 接口定义
  - Project、Track、Module、Asset、Combination
  - TimelineState、ExportOptions、Action
- Python 数据模型（Pydantic）
  - 对应的 Python 模型定义
- 数据验证规则
- 数据转换规则

### 6. [前后端通信模型](./06-api-specification.md)
- API 设计原则
- HTTP API 列表（6大类，30+ 接口）
  - 项目管理 API
  - 素材管理 API
  - 时间线管理 API
  - 组合管理 API
  - 渲染/导出 API
  - 预览 API
- WebSocket API
- 错误响应格式
- 认证与授权
- 速率限制

### 7. [阶段化开发 Roadmap](./07-roadmap.md)
- 7个主要开发阶段
  - 第1阶段：项目基础架构搭建（2-3周）
  - 第2阶段：素材管理系统（2-3周）
  - 第3阶段：时间线核心引擎（3-4周）
  - 第4阶段：模块属性与素材池（2-3周）
  - 第5阶段：遮罩与高级属性（2-3周）
  - 第6阶段：批量组合器（3-4周）
  - 第7阶段：FFmpeg 命令生成与导出（4-5周）
- 每个阶段的交付物、验收标准、技术要点
- 后续阶段规划（可选功能）
- 里程碑总结
- 风险与应对

### 8. [风险点与注意事项](./08-risks-and-considerations.md)
- FFmpeg 相关风险（4项）
  - filter_complex 复杂度
  - 素材编码兼容性
  - FFmpeg 版本差异
  - FFmpeg 执行性能
- 内存与性能风险（3项）
  - 长视频内存消耗
  - 大量模块性能
  - 大量组合内存
- 数据一致性风险（2项）
  - 多客户端并发冲突
  - 数据持久化
- 用户体验风险（2项）
  - 操作复杂度
  - 学习曲线
- 安全风险（2项）
  - 文件上传安全
  - 资源滥用
- 技术债务风险（2项）
  - 代码质量
  - 依赖管理
- 部署与运维风险（2项）
  - 部署复杂度
  - 监控与日志
- 扩展性风险（1项）
  - 功能扩展困难
- 风险优先级总结
- 风险应对时间表

---

## 核心特性

### 产品特性
- ✅ 多轨道时间线（视频轨道、音频轨道）
- ✅ 模块化编辑（图片/视频/文本/音频模块）
- ✅ 素材池（多选随机/顺序）
- ✅ 批量笛卡尔积组合输出
- ✅ 亮度遮罩（黑白图）
- ✅ 模块固定宽度显示（150px）
- ✅ 模块重命名
- ✅ 吸附（Snap）功能
- ✅ 模块跨轨道移动
- ✅ 属性面板
- ✅ FFmpeg 命令生成器

### 技术特性
- ✅ 前后端分离架构
- ✅ TypeScript 类型安全
- ✅ Python 类型注解（Pydantic）
- ✅ 实时协作（WebSocket）
- ✅ 异步任务处理（Celery）
- ✅ 虚拟滚动优化
- ✅ Canvas 高性能渲染

---

## 技术栈

### 前端
- React 18+ (TypeScript)
- 状态管理: Zustand / Redux Toolkit
- UI库: Ant Design / Material-UI
- 时间线渲染: Canvas
- 拖拽库: react-dnd / dnd-kit
- 构建工具: Vite

### 后端
- FastAPI (Python 3.10+)
- 任务队列: Celery + Redis
- 文件存储: 本地文件系统 / MinIO (可选)
- WebSocket: FastAPI WebSocket

### 核心依赖
- FFmpeg: 通过 subprocess 调用
- 图像处理: Pillow (PIL)
- 视频分析: ffmpeg-python / opencv-python

---

## 开发时间线

**总计：18-26周（约4.5-6.5个月）**

| 阶段 | 时间 | 核心功能 |
|------|------|----------|
| 第1阶段 | 2-3周 | 项目架构 |
| 第2阶段 | 2-3周 | 素材管理 |
| 第3阶段 | 3-4周 | 时间线引擎 |
| 第4阶段 | 2-3周 | 属性编辑 |
| 第5阶段 | 2-3周 | 遮罩文本 |
| 第6阶段 | 3-4周 | 组合器 |
| 第7阶段 | 4-5周 | 导出功能 |

---

## 关键设计决策

### 1. Timeline 渲染策略
- **方案**: 虚拟滚动 + Canvas渲染
- **原因**: 支持大量模块、高性能、精确像素控制

### 2. 状态管理策略
- **方案**: Zustand (轻量) 或 Redux Toolkit (成熟)
- **原因**: Timeline状态复杂，需要时间旅行调试

### 3. 素材存储策略
- **方案**: 本地文件系统 + 元数据数据库
- **原因**: 大文件不适合数据库，元数据需要快速查询

### 4. FFmpeg执行策略
- **方案**: Celery异步任务 + Redis队列
- **原因**: 长时间运行，需要进度监控、错误恢复

---

## 使用指南

### 对于架构师
1. 阅读 [架构蓝图](./01-architecture-blueprint.md) 了解整体设计
2. 阅读 [项目目录结构](./02-directory-structure.md) 了解代码组织
3. 阅读 [风险点与注意事项](./08-risks-and-considerations.md) 了解潜在问题

### 对于前端开发
1. 阅读 [关键组件清单](./03-component-inventory.md) 了解组件职责
2. 阅读 [Timeline 引擎数据流](./04-timeline-engine-flow.md) 了解状态管理
3. 阅读 [数据模型接口](./05-data-models.md) 了解 TypeScript 类型
4. 阅读 [API 规范](./06-api-specification.md) 了解后端接口

### 对于后端开发
1. 阅读 [关键组件清单](./03-component-inventory.md) 了解服务职责
2. 阅读 [数据模型接口](./05-data-models.md) 了解 Python 模型
3. 阅读 [API 规范](./06-api-specification.md) 了解接口设计
4. 阅读 [风险点](./08-risks-and-considerations.md) 了解 FFmpeg 相关风险

### 对于项目经理
1. 阅读 [Roadmap](./07-roadmap.md) 了解开发计划
2. 阅读 [风险点](./08-risks-and-considerations.md) 了解项目风险
3. 阅读 [架构蓝图](./01-architecture-blueprint.md) 了解技术选型

---

## 重要提醒

⚠️ **本文档集不包含任何实际代码实现**

- 所有文档均为架构设计、接口定义、流程说明
- 不包含 React 组件实现
- 不包含 Flask/FastAPI 路由实现
- 不包含 FFmpeg 命令生成代码
- 不包含执行脚本

**这些文档是下一阶段开发的输入文档，工程团队应基于这些文档进行实际代码实现。**

---

## 文档维护

- 文档版本：v1.0
- 最后更新：2024-01-01
- 维护者：架构团队

---

## 反馈与改进

如有问题或建议，请通过以下方式反馈：
- 创建 Issue
- 提交 Pull Request
- 联系架构团队

---

## 许可证

[根据项目实际情况填写]

