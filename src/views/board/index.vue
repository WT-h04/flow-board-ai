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
          <el-button
            class="!h-10 !rounded-2xl !bg-blue-600 !px-6 !font-semibold"
            type="primary"
            @click="handleCreateTask"
          >
            新建任务
          </el-button>
        </div>
      </header>

      <AiTaskPanel />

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
        <BoardColumn
          v-for="column in columns"
          :key="column.key"
          :column="column"
          :tasks="column.tasks"
          @edit="handleEditTask"
          @move="handleMoveTask"
        />
      </section>
    </section>

    <TaskForm
      v-model="taskFormVisible"
      :task="currentTask"
      @submit="handleSubmitTask"
      @delete="handleDeleteTask"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import BoardColumn from '../../components/BoardColumn.vue'
import TaskForm from '../../components/TaskForm.vue'
import AiTaskPanel from '../../components/AiTaskPanel.vue'
import { useTaskStore } from '../../store/modules/task'

const taskStore = useTaskStore()
const taskFormVisible = ref(false)
const currentTask = ref(null)

const filters = reactive({
  keyword: '',
  priority: '',
  assignee: ''
})

const columnConfigs = [
  { key: 'todo', title: '待处理', description: '等待拆解或排期' },
  { key: 'doing', title: '进行中', description: '正在开发和验证' },
  { key: 'review', title: '待验收', description: '等待检查和微调' },
  { key: 'done', title: '已完成', description: '已经完成并归档' }
]

const metrics = computed(() => [
  {
    label: '总任务',
    value: taskStore.total,
    hint: '本周',
    badgeClass: 'bg-blue-50 text-blue-700'
  },
  {
    label: '进行中',
    value: taskStore.doingCount,
    hint: '推进中',
    badgeClass: 'bg-amber-50 text-amber-700'
  },
  {
    label: '已完成',
    value: taskStore.doneCount,
    hint: `${taskStore.completionRate}%`,
    badgeClass: 'bg-emerald-50 text-emerald-700'
  },
  {
    label: '高优先级',
    value: taskStore.highPriorityCount,
    hint: '优先处理',
    badgeClass: 'bg-rose-50 text-rose-700'
  },
  {
    label: '完成率',
    value: `${taskStore.completionRate}%`,
    hint: '自动计算',
    badgeClass: 'bg-slate-100 text-slate-700'
  }
])

const columns = computed(() =>
  columnConfigs.map((column) => ({
    ...column,
    tasks: taskStore.getTasksByStatus(column.key)
  }))
)

function handleCreateTask() {
  currentTask.value = null
  taskFormVisible.value = true
}

function handleEditTask(task) {
  currentTask.value = { ...task, tags: [...(task.tags || [])] }
  taskFormVisible.value = true
}

function handleSubmitTask(task) {
  if (task.id) {
    taskStore.updateTask(task)
    ElMessage.success('任务已更新')
  } else {
    taskStore.addTask(task)
    ElMessage.success('任务已创建')
  }
}

function handleDeleteTask(id) {
  taskStore.deleteTask(id)
}

function handleMoveTask({ taskId, nextStatus, orderedIds }) {
  taskStore.moveTask(taskId, nextStatus, orderedIds)
}
</script>
