<template>
  <article
    class="min-h-[520px] rounded-[28px] border border-white/80 bg-white/70 p-4 shadow-[0_18px_60px_rgba(32,70,115,0.1)] backdrop-blur"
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
      @dragover.prevent
      @drop="handleNativeDropOnColumn"
    >
      <template v-if="tasks.length > 0">
        <article
          v-for="task in tasks"
          :key="task.id"
          :data-id="String(task.id)"
          data-task-card
          draggable="true"
          class="group cursor-grab select-none rounded-[22px] border border-white bg-white p-4 text-left shadow-[0_14px_36px_rgba(32,70,115,0.1)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(32,70,115,0.18)] active:cursor-grabbing"
          @click="handleCardClick(task)"
          @dragstart="handleNativeDragStart(task, $event)"
          @dragend="handleNativeDragEnd"
          @dragover.prevent
          @drop.stop.prevent="handleNativeDropOnTask(task, $event)"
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
      </template>

      <div v-else class="flex items-center justify-center py-12">
        <p class="text-sm text-slate-400">暂无任务</p>
      </div>
    </div>
  </article>
</template>

<script setup>
import Sortable from 'sortablejs'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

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
const isDragging = ref(false)
const nativeDragId = ref(null)
let sortableInstance = null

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

function getOrderedIds(container) {
  return Array.from(container.querySelectorAll('[data-id]')).map((element) => element.dataset.id)
}

function handleCardClick(task) {
  if (isDragging.value || nativeDragId.value) return
  emit('edit', task)
}

function getDragTaskId(event) {
  return event.dataTransfer?.getData('text/plain') || nativeDragId.value
}

function getOrderedIdsByTarget(dragTaskId, targetTaskId = null) {
  const dragId = String(dragTaskId)
  const targetId = targetTaskId ? String(targetTaskId) : null

  // 获取当前列中的所有任务ID
  const currentColumnIds = props.tasks.map((task) => String(task.id))
  
  // 如果没有目标任务，放在最后
  if (!targetId || !currentColumnIds.includes(targetId)) {
    const orderedIds = currentColumnIds.filter((id) => id !== dragId)
    orderedIds.push(dragId)
    return orderedIds
  }

  // 找到拖拽任务和目标任务在当前列的位置
  const dragIndexInColumn = currentColumnIds.findIndex((id) => id === dragId)
  const targetIndexInColumn = currentColumnIds.findIndex((id) => id === targetId)

  // 创建新的顺序数组（排除拖拽的任务）
  const orderedIds = currentColumnIds.filter((id) => id !== dragId)
  const newTargetIndex = orderedIds.findIndex((id) => id === targetId)

  // 判断拖拽方向
  if (dragIndexInColumn < targetIndexInColumn) {
    // 从前往后拖：放在目标任务之后
    orderedIds.splice(newTargetIndex + 1, 0, dragId)
  } else {
    // 从后往前拖：放在目标任务之前
    orderedIds.splice(newTargetIndex, 0, dragId)
  }

  return orderedIds
}

function handleNativeDragStart(task, event) {
  nativeDragId.value = String(task.id)
  isDragging.value = true

  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(task.id))
}

function handleNativeDragEnd() {
  window.setTimeout(() => {
    isDragging.value = false
    nativeDragId.value = null
  }, 0)
}

function handleNativeDropOnTask(targetTask, event) {
  const taskId = getDragTaskId(event)
  if (!taskId || String(taskId) === String(targetTask.id)) return

  emit('move', {
    taskId: Number(taskId),
    nextStatus: props.column.key,
    orderedIds: getOrderedIdsByTarget(taskId, targetTask.id)
  })
}

function handleNativeDropOnColumn(event) {
  const taskId = getDragTaskId(event)
  if (!taskId) return

  emit('move', {
    taskId: Number(taskId),
    nextStatus: props.column.key,
    orderedIds: getOrderedIdsByTarget(taskId)
  })
}

function initSortable() {
  if (!taskListRef.value || sortableInstance) return

  sortableInstance = Sortable.create(taskListRef.value, {
    group: { name: 'tasks', pull: true, put: true },
    animation: 200,
    swapThreshold: 0.65,
    ghostClass: 'opacity-50',
    chosenClass: 'ring-2 ring-blue-300',
    dragClass: 'rotate-1',
    draggable: '[data-task-card]',
    forceFallback: false,
    onStart() {
      isDragging.value = true
    },
    onEnd(event) {
      const taskId = event.item?.dataset.id
      const nextStatus = event.to?.dataset.status
      const orderedIds = getOrderedIds(event.to)

      window.setTimeout(() => {
        isDragging.value = false
      }, 0)

      if (!taskId || !nextStatus) return

      emit('move', {
        taskId: Number(taskId),
        nextStatus,
        orderedIds
      })
    }
  })
}

watch(
  () => props.tasks,
  async () => {
    await nextTick()
    initSortable()
  },
  { deep: true }
)

onMounted(() => {
  initSortable()
})

onBeforeUnmount(() => {
  sortableInstance?.destroy()
  sortableInstance = null
})
</script>
