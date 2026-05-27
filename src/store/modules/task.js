import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getStorage, setStorage } from '../../utils/storage'

const STORAGE_KEY = 'flowboard_tasks'
const VALID_STATUSES = ['todo', 'doing', 'review', 'done']
const VALID_PRIORITIES = ['high', 'medium', 'low']
let taskIdSeed = Date.now()

const defaultTasks = [
  {
    id: 1,
    title: '梳理 AI 任务拆解规则',
    description: '定义需求输入后如何生成标题、优先级、标签和负责人。',
    status: 'todo',
    priority: 'high',
    assignee: '张三',
    tags: ['AI', '规划'],
    dueDate: '2026-05-23',
    createTime: '2026-05-21 10:00:00',
    sort: 1
  },
  {
    id: 2,
    title: '设计任务详情字段',
    description: '确认标题、描述、状态、优先级、截止日期等字段结构。',
    status: 'todo',
    priority: 'medium',
    assignee: '李四',
    tags: ['表单', '数据'],
    dueDate: '2026-05-24',
    createTime: '2026-05-21 10:10:00',
    sort: 2
  },
  {
    id: 3,
    title: '搭建静态看板页面',
    description: '完成顶部工具栏、AI 助手、统计卡片和四列看板。',
    status: 'doing',
    priority: 'high',
    assignee: '张三',
    tags: ['Vue3', 'UI'],
    dueDate: '2026-05-21',
    createTime: '2026-05-21 10:20:00',
    sort: 1
  },
  {
    id: 4,
    title: '规划 Pinia taskStore',
    description: '设计 addTask、updateTask、deleteTask 和持久化方法。',
    status: 'doing',
    priority: 'medium',
    assignee: '李四',
    tags: ['Pinia'],
    dueDate: '2026-05-22',
    createTime: '2026-05-21 10:30:00',
    sort: 2
  },
  {
    id: 5,
    title: '确认协作工具视觉风格',
    description: '避免后台表格感，保持宽松、轻量、任务流转导向。',
    status: 'review',
    priority: 'medium',
    assignee: '王五',
    tags: ['体验'],
    dueDate: '2026-05-22',
    createTime: '2026-05-21 10:40:00',
    sort: 1
  },
  {
    id: 6,
    title: '确定项目边界',
    description: '明确不做登录、后端、权限和多人实时协作。',
    status: 'done',
    priority: 'high',
    assignee: '王五',
    tags: ['范围'],
    dueDate: '2026-05-20',
    createTime: '2026-05-21 10:50:00',
    sort: 1
  }
]

function createTimeText() {
  return new Date().toLocaleString('zh-CN', { hour12: false })
}

function createTaskId() {
  taskIdSeed += 1
  return taskIdSeed
}

function normalizeTask(task) {
  return {
    id: task.id || createTaskId(),
    title: task.title || '未命名任务',
    description: task.description || '',
    status: VALID_STATUSES.includes(task.status) ? task.status : 'todo',
    priority: VALID_PRIORITIES.includes(task.priority) ? task.priority : 'medium',
    assignee: task.assignee || '未分配',
    tags: Array.isArray(task.tags) ? task.tags : [],
    dueDate: task.dueDate || '',
    createTime: task.createTime || createTimeText(),
    sort: Number.isFinite(task.sort) ? task.sort : Date.now()
  }
}

function normalizeTaskList(taskList) {
  const usedIds = new Set()

  return taskList.map((task, index) => {
    let id = task?.id

    if (!id || usedIds.has(String(id))) {
      id = createTaskId()
    }

    usedIds.add(String(id))

    return normalizeTask({
      ...task,
      id,
      sort: Number.isFinite(task?.sort) ? task.sort : index + 1
    })
  })
}

function loadInitialTasks() {
  const storedTasks = getStorage(STORAGE_KEY, null)

  if (Array.isArray(storedTasks)) {
    const normalizedTasks = normalizeTaskList(storedTasks)
    setStorage(STORAGE_KEY, normalizedTasks)
    return normalizedTasks
  }

  const initialTasks = normalizeTaskList(defaultTasks)
  setStorage(STORAGE_KEY, initialTasks)
  return initialTasks
}

export const useTaskStore = defineStore('task', () => {
  const tasks = ref(loadInitialTasks())

  const total = computed(() => tasks.value.length)
  const doingCount = computed(() => tasks.value.filter((task) => task.status === 'doing').length)
  const doneCount = computed(() => tasks.value.filter((task) => task.status === 'done').length)
  const highPriorityCount = computed(() =>
    tasks.value.filter((task) => task.priority === 'high').length
  )
  const completionRate = computed(() => {
    if (!total.value) return 0
    return Math.round((doneCount.value / total.value) * 100)
  })

  function saveTasks() {
    setStorage(STORAGE_KEY, tasks.value)
  }

  function getTaskById(id) {
    return tasks.value.find((task) => String(task.id) === String(id))
  }

  function getTasksByStatus(status) {
    return tasks.value
      .filter((task) => task.status === status)
      .sort((a, b) => a.sort - b.sort)
  }

  function addTask(task) {
    const sameStatusTasks = getTasksByStatus(task.status || 'todo')
    const newTask = normalizeTask({
      ...task,
      id: createTaskId(),
      createTime: createTimeText(),
      sort: sameStatusTasks.length + 1
    })

    tasks.value.push(newTask)
    saveTasks()
  }

  function updateTask(nextTask) {
    tasks.value = tasks.value.map((task) =>
      task.id === nextTask.id ? normalizeTask({ ...task, ...nextTask }) : task
    )
    saveTasks()
  }

  function deleteTask(id) {
    tasks.value = tasks.value.filter((task) => task.id !== id)
    saveTasks()
  }

  function normalizeColumnSort(status) {
    getTasksByStatus(status).forEach((task, index) => {
      task.sort = index + 1
    })
  }

  function moveTask(taskId, nextStatus, orderedIds = []) {
    const targetTask = getTaskById(taskId)
    if (!targetTask) return

    const previousStatus = targetTask.status
    targetTask.status = nextStatus

    if (orderedIds.length === 0) {
      orderedIds = getTasksByStatus(nextStatus).map((t) => String(t.id))
    }

    orderedIds.forEach((id, index) => {
      const task = getTaskById(id)
      if (task) {
        task.status = nextStatus
        task.sort = index + 1
      }
    })

    if (previousStatus !== nextStatus) {
      normalizeColumnSort(previousStatus)
    }

    saveTasks()
  }

  function exportTasks() {
    return tasks.value.map((task) => ({ ...task, tags: [...(task.tags || [])] }))
  }

  function importTasks(nextTasks) {
    if (!Array.isArray(nextTasks)) {
      throw new Error('导入数据必须是任务数组')
    }

    const validTasks = nextTasks
      .filter((task) => task && typeof task.title === 'string' && task.title.trim())
      .map((task) => ({
          ...task,
          title: task.title.trim()
      }))

    if (validTasks.length === 0) {
      throw new Error('导入数据中没有有效任务')
    }

    tasks.value = normalizeTaskList(validTasks)
    ;VALID_STATUSES.forEach(normalizeColumnSort)
    saveTasks()
  }

  function resetTasks() {
    tasks.value = normalizeTaskList(defaultTasks)
    saveTasks()
  }

  return {
    tasks,
    total,
    doingCount,
    doneCount,
    highPriorityCount,
    completionRate,
    getTaskById,
    getTasksByStatus,
    addTask,
    updateTask,
    deleteTask,
    normalizeColumnSort,
    moveTask,
    exportTasks,
    importTasks,
    resetTasks
  }
})
