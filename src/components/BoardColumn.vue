<template>
  <article
    class="min-h-[520px] rounded-[28px] border border-white/80 bg-white/70 p-4 shadow-[0_18px_60px_rgba(32,70,115,0.1)] backdrop-blur"
    :class="{ 'ring-2 ring-blue-200': dragState.overStatus === column.key }"
    :data-status="column.key"
    data-board-column
  >
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h2 class="text-lg font-black text-slate-950">{{ column.title }}</h2>
        <p class="mt-1 text-xs font-medium text-slate-500">{{ column.description }}</p>
      </div>
      <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
        {{ tasks.length }}
      </span>
    </div>

    <div
      ref="taskListRef"
      class="flex min-h-[430px] flex-col gap-4 rounded-[22px]"
      :data-status="column.key"
      data-task-list
    >
      <template v-if="tasks.length > 0">
        <article
          v-for="task in tasks"
          :key="task.id"
          :data-id="String(task.id)"
          :data-sort="task.sort"
          data-task-card
          class="group cursor-grab select-none rounded-[22px] border border-white bg-white p-4 text-left shadow-[0_14px_36px_rgba(32,70,115,0.1)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(32,70,115,0.18)] active:cursor-grabbing"
          :class="{ 'opacity-35': dragState.taskId === String(task.id) && dragState.dragging }"
          @click="handleCardClick(task)"
          @pointerdown="handlePointerDown(task, $event)"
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
            <span
              class="flex items-center gap-2"
              :class="getDueDateState(task).dateClass"
            >
              <span>{{ task.dueDate }}</span>
              <span
                v-if="getDueDateState(task).label"
                class="rounded-full px-2 py-0.5 text-xs font-bold"
                :class="getDueDateState(task).tagClass"
              >
                {{ getDueDateState(task).label }}
              </span>
            </span>
          </div>
        </article>
      </template>

      <div v-else class="pointer-events-none flex items-center justify-center py-12">
        <p class="text-sm text-slate-400">暂无任务</p>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="insertionLine.visible"
        class="pointer-events-none fixed z-[9998] h-1 rounded-full bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.18)]"
        :style="insertionLineStyle"
      />
      <article
        v-if="dragState.dragging && dragState.task"
        class="pointer-events-none fixed z-[9999] w-[320px] select-none rounded-[22px] border border-white bg-white p-4 text-left shadow-[0_24px_70px_rgba(32,70,115,0.28)]"
        :style="ghostStyle"
      >
        <div class="flex items-start justify-between gap-3">
          <h3 class="text-base font-black leading-6 text-slate-950">{{ dragState.task.title }}</h3>
          <span
            class="rounded-full px-3 py-1 text-xs font-bold"
            :class="priorityClassMap[dragState.task.priority]"
          >
            {{ priorityTextMap[dragState.task.priority] }}
          </span>
        </div>
        <p class="mt-3 text-sm leading-6 text-slate-500">{{ dragState.task.description }}</p>
      </article>
    </Teleport>
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'

const props = defineProps({
  column: {
    type: Object,
    required: true
  },
  tasks: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['edit', 'move'])

const taskListRef = ref(null)
const suppressClick = ref(false)

const dragState = reactive({
  task: null,
  taskId: '',
  startX: 0,
  startY: 0,
  x: 0,
  y: 0,
  offsetX: 24,
  offsetY: 24,
  dragging: false,
  overStatus: ''
})

const insertionLine = reactive({
  visible: false,
  left: 0,
  top: 0,
  width: 0
})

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

const ghostStyle = computed(() => ({
  left: `${dragState.x - dragState.offsetX}px`,
  top: `${dragState.y - dragState.offsetY}px`
}))

const insertionLineStyle = computed(() => ({
  left: `${insertionLine.left}px`,
  top: `${insertionLine.top}px`,
  width: `${insertionLine.width}px`
}))

function handleCardClick(task) {
  if (suppressClick.value || dragState.dragging) return
  emit('edit', task)
}

function getTodayText() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getDateDistance(dateText) {
  const targetDate = new Date(`${dateText}T00:00:00`)
  const today = new Date(`${getTodayText()}T00:00:00`)

  return Math.round((targetDate.getTime() - today.getTime()) / 86400000)
}

function isOverdue(task) {
  return Boolean(task.dueDate && task.status !== 'done' && getDateDistance(task.dueDate) < 0)
}

function getDueDateState(task) {
  if (!task.dueDate || task.status === 'done') {
    return {
      label: '',
      dateClass: 'text-slate-400',
      tagClass: ''
    }
  }

  const distance = getDateDistance(task.dueDate)

  if (distance < 0) {
    return {
      label: '已逾期',
      dateClass: 'font-semibold text-rose-600',
      tagClass: 'bg-rose-50 text-rose-700'
    }
  }

  if (distance === 0) {
    return {
      label: '今日到期',
      dateClass: 'font-semibold text-amber-600',
      tagClass: 'bg-amber-50 text-amber-700'
    }
  }

  if (distance <= 3) {
    return {
      label: '即将到期',
      dateClass: 'font-semibold text-orange-600',
      tagClass: 'bg-orange-50 text-orange-700'
    }
  }

  return {
    label: '',
    dateClass: 'text-slate-400',
    tagClass: ''
  }
}

function handlePointerDown(task, event) {
  if (event.button !== 0) return

  const cardRect = event.currentTarget.getBoundingClientRect()

  dragState.task = task
  dragState.taskId = String(task.id)
  dragState.startX = event.clientX
  dragState.startY = event.clientY
  dragState.x = event.clientX
  dragState.y = event.clientY
  dragState.offsetX = event.clientX - cardRect.left
  dragState.offsetY = event.clientY - cardRect.top
  dragState.dragging = false
  dragState.overStatus = props.column.key

  window.addEventListener('pointermove', handlePointerMove)
  window.addEventListener('pointerup', handlePointerUp)
  window.addEventListener('pointercancel', handlePointerCancel)
}

function handlePointerMove(event) {
  const distance = Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY)

  dragState.x = event.clientX
  dragState.y = event.clientY

  if (!dragState.dragging && distance > 3) {
    dragState.dragging = true
    suppressClick.value = true
    document.body.style.userSelect = 'none'
  }

  if (dragState.dragging) {
    const column = getDropColumn(event.clientX, event.clientY)
    dragState.overStatus = column?.dataset.status || ''
    updateInsertionLine(column, event.clientY)
  }
}

function handlePointerUp(event) {
  removePointerListeners()

  if (dragState.dragging) {
    const dropColumn = getDropColumn(event.clientX, event.clientY)

    if (dropColumn) {
      const nextStatus = dropColumn.dataset.status
      const { orderedIds } = getDropInfo(dropColumn, dragState.taskId, event.clientY)

      emit('move', {
        taskId: Number(dragState.taskId),
        nextStatus,
        orderedIds
      })
    }
  }

  resetDragState()
}

function handlePointerCancel() {
  removePointerListeners()
  resetDragState()
}

function getDropColumn(x, y) {
  const element = document.elementFromPoint(x, y)
  const taskList = element?.closest?.('[data-task-list]')
  if (taskList) return taskList

  const boardColumn = element?.closest?.('[data-board-column]')
  if (boardColumn) {
    return boardColumn.querySelector('[data-task-list]')
  }

  return getDropColumnByRect(x, y)
}

function getDropColumnByRect(x, y) {
  return (
    Array.from(document.querySelectorAll('[data-board-column]')).find((columnElement) => {
      const rect = columnElement.getBoundingClientRect()
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    })?.querySelector('[data-task-list]') || null
  )
}

function getDropInfo(columnElement, dragTaskId, pointerY) {
  const taskCards = Array.from(columnElement.querySelectorAll('[data-task-card]')).filter(
    (card) => card.dataset.id !== dragTaskId
  )
  const targetStatus = columnElement.dataset.status
  const baseOrderedIds =
    targetStatus === props.column.key
      ? props.tasks.map((task) => String(task.id)).filter((id) => id !== dragTaskId)
      : taskCards
          .sort((a, b) => Number(a.dataset.sort || 0) - Number(b.dataset.sort || 0))
          .map((card) => card.dataset.id)
  const insertIndex = taskCards.findIndex((card) => {
    const rect = card.getBoundingClientRect()
    return pointerY < rect.top + rect.height * 0.2
  })
  const nextIndex = insertIndex === -1 ? baseOrderedIds.length : insertIndex

  baseOrderedIds.splice(nextIndex, 0, dragTaskId)

  return {
    orderedIds: baseOrderedIds,
    insertIndex: nextIndex,
    lineRect: getInsertionLineRect(columnElement, taskCards, nextIndex)
  }
}

function getInsertionLineRect(columnElement, taskCards, insertIndex) {
  const columnRect = columnElement.getBoundingClientRect()
  const left = columnRect.left + 18
  const width = Math.max(columnRect.width - 36, 80)

  if (taskCards.length === 0) {
    return {
      left,
      top: columnRect.top + 8,
      width
    }
  }

  if (insertIndex >= taskCards.length) {
    const lastRect = taskCards[taskCards.length - 1].getBoundingClientRect()
    return {
      left,
      top: lastRect.bottom + 8,
      width
    }
  }

  const targetRect = taskCards[insertIndex].getBoundingClientRect()
  return {
    left,
    top: targetRect.top - 8,
    width
  }
}

function updateInsertionLine(columnElement, pointerY) {
  if (!columnElement) {
    insertionLine.visible = false
    return
  }

  const { lineRect } = getDropInfo(columnElement, dragState.taskId, pointerY)

  insertionLine.visible = true
  insertionLine.left = lineRect.left
  insertionLine.top = lineRect.top
  insertionLine.width = lineRect.width
}

function removePointerListeners() {
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerup', handlePointerUp)
  window.removeEventListener('pointercancel', handlePointerCancel)
}

function resetDragState() {
  document.body.style.userSelect = ''
  dragState.task = null
  dragState.taskId = ''
  dragState.dragging = false
  dragState.overStatus = ''
  insertionLine.visible = false

  window.setTimeout(() => {
    suppressClick.value = false
  }, 120)
}

onBeforeUnmount(() => {
  removePointerListeners()
  document.body.style.userSelect = ''
})
</script>
