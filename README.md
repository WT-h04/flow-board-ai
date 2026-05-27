# FlowBoard AI

FlowBoard AI 是一个基于 Vue3 的 AI 辅助任务协作看板。用户可以输入自然语言需求，系统通过 Mock AI 拆解为任务建议，并支持一键生成任务卡片。任务进入看板后，可以进行新增、编辑、删除、筛选、统计、同列排序和跨列拖拽流转，数据会持久化到 localStorage。

## 技术栈

- Vue3
- Pinia
- Element Plus
- Tailwind CSS
- Pointer Events
- Vite
- localStorage

## 核心功能

- 四列任务看板：待处理、进行中、待验收、已完成
- 任务新增、编辑、删除和详情抽屉
- 任务关键词搜索、优先级筛选和负责人筛选
- 任务统计卡片：总任务、进行中、已完成、高优先级、完成率
- Pointer Events 支持同列排序和跨列拖拽
- 拖拽后同步任务 status 和 sort，并持久化到 localStorage
- Mock AI 支持需求拆解、今日计划和项目总结
- AI 拆解结果返回结构化任务对象，并支持一键生成任务卡片
- AI 今日计划和项目总结支持打字机流式输出
- 支持任务数据导出 JSON、导入 JSON 和重置示例数据

## 项目亮点

- 自然语言需求拆解为任务：用户输入一句需求，Mock AI 会根据关键词或通用模板生成任务建议。
- AI 结果一键生成任务卡片：AI 拆解结果包含标题、描述、优先级、负责人、标签和截止日期，可以直接写入看板。
- 自定义 Pointer 拖拽实现同列排序和跨列拖拽：任务卡片既可以在同一列内调整顺序，也可以拖动到其他状态列。
- 拖拽后同步 status 和 sort：跨列拖拽会更新任务状态，同列排序会更新任务顺序，并自动保存到 localStorage。
- Pinia 管理任务状态和统计数据：任务列表、状态流转、筛选结果和统计卡片都由统一状态驱动。
- Mock AI Service 预留真实 AI API 扩展点：当前使用本地 Mock 服务保证演示稳定，后续可以新增 OpenAIService 并通过 provider 切换。
- 打字机流式输出：今日计划和项目总结逐字展示，生成过程中显示光标并禁用重复操作。
- 本地数据管理：支持导出、导入和重置任务数据，方便纯前端项目演示与恢复。
- 构建体积优化：通过 Element Plus 按需注册和 Vite manualChunks 拆分依赖，降低主包体积。

## 项目截图

### 主看板页面

![主看板页面](docs/images/board.png)

### AI 结构化任务生成结果

![AI 结构化任务生成结果](docs/images/ai-panel.png)

### 拖拽排序与数据管理

![拖拽排序与数据管理](docs/images/drag-data.png)

## 核心实现原理

### AI 任务生成流程

用户在 AI 面板输入自然语言需求后，`AiTaskPanel` 通过 `useAI` 调用 `MockAIService`。Mock 服务会返回结构化任务对象，包含标题、描述、优先级、负责人、标签和截止日期。页面先以卡片形式预览生成结果，用户点击“一键生成任务”后，再将这些任务写入 Pinia 的 `taskStore`，并默认进入“待处理”队列。

### 拖拽排序与跨列流转

看板拖拽基于 Pointer Events 实现。拖拽过程中根据鼠标坐标判断当前目标列，并根据插入线位置计算新的 `orderedIds`。释放鼠标后调用 `taskStore.moveTask`，统一更新任务的 `status` 和 `sort`。更新完成后写入 localStorage，因此刷新页面后仍能恢复拖拽后的列状态和排序结果。

### 状态管理与持久化

任务数组由 Pinia 统一管理，页面中的统计卡片、筛选结果和四列看板都由状态派生得到。`getTasksByStatus` 会按照任务状态过滤，并根据 `sort` 排序。每次新增、编辑、删除、拖拽、导入或重置任务后，都会同步保存到 localStorage，保证纯前端环境下也能保留用户操作结果。

### 本地数据导入导出

导出功能会将当前任务数组序列化为 JSON 文件，方便备份或演示。导入时会对 JSON 数据进行基础校验：必须是数组，每项至少包含 `title`，非法的 `status` 和 `priority` 会使用默认值，非法的 `tags` 会重置为空数组。校验通过后，任务会写入 Pinia，并同步持久化到 localStorage。

## 核心难点与解决方案

### 拖拽排序与跨列流转

拖拽基于 Pointer Events 监听任务卡片的移动过程，通过 `document.elementFromPoint` 判断当前目标列，再根据鼠标 Y 坐标计算插入位置并生成 `orderedIds`。拖拽结束后统一交给 `taskStore.moveTask` 更新任务的 `status` 和 `sort`，避免直接操作 DOM 导致视图、状态和持久化数据不一致。

### AI 逻辑分层

AI 能力拆成 Service、Composable 和组件三层：`MockAIService` 负责生成逻辑，`useAI` 负责状态、错误和调用封装，`AiTaskPanel` 只负责页面交互和结果展示。后续如果需要接入真实 AI，可以新增 `OpenAIService`，并通过 provider 切换。

当前项目默认使用 `mock` provider，保证本地演示不依赖网络、额度和 API Key。`src/services/ai/index.js` 已通过 `createAIService(provider)` 预留切换入口，后续可以通过 `VITE_AI_PROVIDER=openai` 切换到真实 provider。真实 API Key 不应写入前端代码，推荐由服务端代理安全调用 AI 接口。

### 本地持久化与数据恢复

任务数据统一由 Pinia 管理。新增、编辑、删除、拖拽、导入和重置任务后，都会同步写入 localStorage；页面刷新后再从本地数据恢复任务状态和排序，保证纯前端环境下也能保留操作结果。

### 导入数据校验

导入 JSON 前会校验数据结构。数据必须是数组，缺少 `title` 的任务不会导入；`status`、`priority`、`tags` 等字段不合法时使用默认值兜底，避免异常数据破坏看板展示和拖拽排序。

### AI 打字机输出

今日计划和项目总结通过 `useTypewriterStream` 封装逐字输出逻辑，使用 `[...text]` 遍历字符串以兼容中文字符。输出过程中禁用按钮，组件卸载时清理定时器，避免重复触发和内存泄漏。

## 项目结构

```text
src
├─ api
│  └─ ai.js
├─ composables
│  └─ useAI.js
├─ components
│  ├─ AiTaskPanel.vue
│  ├─ BoardColumn.vue
│  ├─ DataActions.vue
│  └─ TaskForm.vue
├─ services
│  └─ ai
│     ├─ MockAIService.js
│     └─ index.js
├─ store
│  ├─ index.js
│  └─ modules
│     └─ task.js
├─ utils
│  └─ storage.js
├─ views
│  └─ board
│     └─ index.vue
├─ App.vue
├─ main.js
└─ style.css
```

## 启动方式

```bash
npm install
npm run dev
```

启动后访问 Vite 输出的本地地址，通常是：

```text
http://localhost:5173
```

## 构建方式

```bash
npm run build
```

如果在 Windows PowerShell 中遇到 npm.ps1 执行策略限制，可以使用：

```bash
npm.cmd run build
```

项目已通过 `manualChunks` 拆分 Vue、Pinia、Element Plus 等依赖，并按需注册 Element Plus 组件，避免主要业务代码和第三方库全部打进同一个 JS 文件。

## 测试方式

```bash
npm run test
```

当前使用 Vitest 覆盖任务同列排序、跨列移动、导入数据校验、AI 结构化任务生成和打字机输出等核心逻辑。

## 后续优化方向

- 补充 README 截图，展示主看板、AI 任务生成和数据管理区域。
- 后续可继续接入 OpenAIService provider，但需要通过服务端代理保护 API Key。

## 面试讲解重点

- 为什么任务数据需要 status 和 sort 两个字段
- 拖拽后如何同步 DOM 顺序、Pinia 状态和 localStorage
- Pinia 如何管理任务列表、筛选结果和统计数据
- 为什么当前使用 Mock AI，以及后续如何扩展真实 AI provider
- 这个项目如何区别于传统后台管理系统
