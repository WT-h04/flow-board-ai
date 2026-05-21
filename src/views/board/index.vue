<template>
  <div class="min-h-screen px-6 py-6 lg:px-10">
    <section class="mx-auto flex max-w-[1480px] flex-col gap-6">
      <header
        class="flex flex-col gap-5 rounded-[28px] border border-white/70 bg-white/78 p-5 shadow-[0_24px_80px_rgba(32,70,115,0.12)] backdrop-blur xl:flex-row xl:items-center xl:justify-between"
      >
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.28em] text-blue-600">
            AI-powered workspace
          </p>
          <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
            FlowBoard AI
          </h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            用自然语言拆解任务，再把任务推进到看板里持续流转。
          </p>
        </div>

        <div class="grid gap-3 md:grid-cols-[minmax(220px,1fr)_160px_160px_auto] xl:min-w-[760px]">
          <el-input v-model="filters.keyword" size="large" placeholder="搜索任务、标签或负责人" clearable />
          <el-select v-model="filters.priority" size="large" placeholder="优先级" clearable>
            <el-option label="高优先级" value="high" />
            <el-option label="中优先级" value="medium" />
            <el-option label="低优先级" value="low" />
          </el-select>
          <el-select v-model="filters.assignee" size="large" placeholder="负责人" clearable>
            <el-option label="张三" value="张三" />
            <el-option label="李四" value="李四" />
            <el-option label="王五" value="王五" />
          </el-select>
          <el-button class="!h-10 !rounded-2xl !bg-blue-600 !px-6 !font-semibold" type="primary">
            新建任务
          </el-button>
        </div>
      </header>

      <section
        class="grid gap-5 rounded-[28px] border border-blue-100/80 bg-blue-950 p-5 text-white shadow-[0_24px_80px_rgba(15,38,80,0.22)] lg:grid-cols-[1.1fr_0.9fr]"
      >
        <div class="flex flex-col gap-4">
          <div>
            <p class="text-sm font-semibold uppercase tracking-[0.24em] text-blue-200">
              AI 任务助手
            </p>
            <h2 class="mt-2 text-2xl font-bold">把一句需求拆成可执行任务</h2>
          </div>
          <el-input
            v-model="aiPrompt"
            type="textarea"
            :rows="4"
            resize="none"
            placeholder="例如：我要做一个商城后台的商品管理模块"
          />
          <div class="flex flex-wrap gap-3">
            <el-button class="!rounded-2xl !px-5" type="primary">生成任务拆解</el-button>
            <el-button class="!rounded-2xl !border-white/20 !bg-white/10 !px-5 !text-white">
              生成今日计划
            </el-button>
            <el-button class="!rounded-2xl !border-white/20 !bg-white/10 !px-5 !text-white">
              生成项目总结
            </el-button>
          </div>
        </div>

        <div class="rounded-[24px] border border-white/10 bg-white/10 p-5">
          <p class="text-sm font-semibold text-blue-100">AI 预览结果</p>
          <div class="mt-4 flex flex-col gap-3">
            <div
              v-for="item in aiPreview"
              :key="item"
              class="rounded-2xl border border-white/10 bg-white/12 px-4 py-3 text-sm text-blue-50"
            >
              {{ item }}
            </div>
          </div>
        </div>
      </section>

      <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <article
          v-for="metric in metrics"
          :key="metric.label"
          class="rounded-[24px] border border-white/80 bg-white/82 p-5 shadow-[0_18px_50px_rgba(32,70,115,0.1)] backdrop-blur transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(32,70,115,0.16)]"
        >
          <p class="text-sm font-medium text-slate-500">{{ metric.label }}</p>
          <div class="mt-3 flex items-end justify-between gap-3">
            <strong class="text-3xl font-black text-slate-950">{{ metric.value }}</strong>
            <span class="rounded-full px-3 py-1 text-xs font-bold" :class="metric.badgeClass">
              {{ metric.hint }}
            </span>
          </div>
        </article>
      </section>

      <section class="grid gap-5 xl:grid-cols-4">
        <article
          v-for="column in columns"
          :key="column.key"
          class="min-h-[520px] rounded-[28px] border border-white/80 bg-white/70 p-4 shadow-[0_18px_60px_rgba(32,70,115,0.1)] backdrop-blur"
        >
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-black text-slate-950">{{ column.title }}</h2>
              <p class="mt-1 text-xs font-medium text-slate-500">{{ column.description }}</p>
            </div>
            <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
              {{ column.tasks.length }}
            </span>
          </div>

          <div class="flex flex-col gap-4">
            <article
              v-for="task in column.tasks"
              :key="task.id"
              class="group rounded-[22px] border border-white bg-white p-4 text-left shadow-[0_14px_36px_rgba(32,70,115,0.1)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(32,70,115,0.18)]"
            >
              <div class="flex items-start justify-between gap-3">
                <h3 class="text-base font-black leading-6 text-slate-950">{{ task.title }}</h3>
                <span
                  class="rounded-full px-3 py-1 text-xs font-bold"
                  :class="priorityClassMap[task.priority]"
                >
                  {{ priorityTextMap[task.priority] }}
                </span>
              </div>
              <p class="mt-3 text-sm leading-6 text-slate-500">{{ task.description }}</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <span
                  v-for="tag in task.tags"
                  :key="tag"
                  class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                >
                  {{ tag }}
                </span>
              </div>
              <div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span class="font-semibold text-slate-700">{{ task.assignee }}</span>
                <span class="text-slate-400">{{ task.dueDate }}</span>
              </div>
            </article>
          </div>
        </article>
      </section>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'

const filters = reactive({
  keyword: '',
  priority: '',
  assignee: ''
})

const aiPrompt = ref('')

const aiPreview = [
  '拆解页面结构与组件边界',
  '实现任务表单和本地持久化',
  '接入拖拽后同步 status 与 sort'
]

const metrics = [
  { label: '总任务', value: 11, hint: '本周', badgeClass: 'bg-blue-50 text-blue-700' },
  { label: '进行中', value: 3, hint: '推进中', badgeClass: 'bg-amber-50 text-amber-700' },
  { label: '已完成', value: 4, hint: '36%', badgeClass: 'bg-emerald-50 text-emerald-700' },
  { label: '高优先级', value: 3, hint: '优先处理', badgeClass: 'bg-rose-50 text-rose-700' },
  { label: '完成率', value: '36%', hint: '稳定', badgeClass: 'bg-slate-100 text-slate-700' }
]

const priorityTextMap = {
  high: '高',
  medium: '中',
  low: '低'
}

const priorityClassMap = {
  high: 'bg-rose-50 text-rose-700',
  medium: 'bg-amber-50 text-amber-700',
  low: 'bg-emerald-50 text-emerald-700'
}

const columns = [
  {
    key: 'todo',
    title: '待处理',
    description: '等待拆解或排期',
    tasks: [
      {
        id: 1,
        title: '梳理 AI 任务拆解规则',
        description: '定义需求输入后如何生成标题、优先级、标签和负责人。',
        priority: 'high',
        assignee: '张三',
        dueDate: '05-23',
        tags: ['AI', '规划']
      },
      {
        id: 2,
        title: '设计任务详情字段',
        description: '确认标题、描述、状态、优先级、截止日期等字段结构。',
        priority: 'medium',
        assignee: '李四',
        dueDate: '05-24',
        tags: ['表单', '数据']
      },
      {
        id: 3,
        title: '准备 README 截图目录',
        description: '预留项目展示截图位置，方便后续写简历和仓库说明。',
        priority: 'low',
        assignee: '王五',
        dueDate: '05-26',
        tags: ['文档']
      }
    ]
  },
  {
    key: 'doing',
    title: '进行中',
    description: '正在开发和验证',
    tasks: [
      {
        id: 4,
        title: '搭建静态看板页面',
        description: '完成顶部工具栏、AI 助手、统计卡片和四列看板。',
        priority: 'high',
        assignee: '张三',
        dueDate: '05-21',
        tags: ['Vue3', 'UI']
      },
      {
        id: 5,
        title: '规划 Pinia taskStore',
        description: '设计 addTask、updateTask、deleteTask 和持久化方法。',
        priority: 'medium',
        assignee: '李四',
        dueDate: '05-22',
        tags: ['Pinia']
      }
    ]
  },
  {
    key: 'review',
    title: '待验收',
    description: '等待检查和微调',
    tasks: [
      {
        id: 6,
        title: '确认协作工具视觉风格',
        description: '避免后台表格感，保持宽松、轻量、任务流转导向。',
        priority: 'medium',
        assignee: '王五',
        dueDate: '05-22',
        tags: ['体验']
      },
      {
        id: 7,
        title: '验收任务卡片信息层级',
        description: '检查标题、优先级、负责人、截止日期是否清晰可读。',
        priority: 'low',
        assignee: '张三',
        dueDate: '05-23',
        tags: ['验收']
      }
    ]
  },
  {
    key: 'done',
    title: '已完成',
    description: '已经完成并归档',
    tasks: [
      {
        id: 8,
        title: '确定项目边界',
        description: '明确不做登录、后端、权限和多人实时协作。',
        priority: 'high',
        assignee: '李四',
        dueDate: '05-20',
        tags: ['范围']
      },
      {
        id: 9,
        title: '确定技术栈',
        description: '选定 Vue3、Vite、Element Plus、SortableJS 和 localStorage。',
        priority: 'medium',
        assignee: '王五',
        dueDate: '05-20',
        tags: ['技术栈']
      },
      {
        id: 10,
        title: '初始化项目仓库',
        description: '完成基础项目创建和依赖安装。',
        priority: 'low',
        assignee: '张三',
        dueDate: '05-21',
        tags: ['Git']
      }
    ]
  }
]
</script>
