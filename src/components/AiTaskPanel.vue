<template>
  <section class="grid gap-5 rounded-[28px] border border-blue-100/80 bg-blue-950 p-5 text-white shadow-[0_24px_80px_rgba(15,38,80,0.22)] lg:grid-cols-[1.1fr_0.9fr]">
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
        placeholder="例如：我想做一个商城后台的商品管理模块"
      />
      <div class="flex flex-wrap gap-3">
        <el-button
          :loading="isDecomposing"
          :disabled="isDecomposing || isGeneratingPlan || isGeneratingSummary"
          class="!rounded-2xl !px-5"
          type="primary"
          @click="handleDecomposeTask"
        >
          {{ isDecomposing ? '生成中...' : '生成任务拆解' }}
        </el-button>
        <el-button
          :loading="isGeneratingPlan"
          :disabled="isDecomposing || isGeneratingPlan || isGeneratingSummary"
          class="!rounded-2xl !border-white/20 !bg-white/10 !px-5 !text-white"
          @click="handleGenerateDailyPlan"
        >
          {{ isGeneratingPlan ? '生成中...' : '生成今日计划' }}
        </el-button>
        <el-button
          :loading="isGeneratingSummary"
          :disabled="isDecomposing || isGeneratingPlan || isGeneratingSummary"
          class="!rounded-2xl !border-white/20 !bg-white/10 !px-5 !text-white"
          @click="handleGenerateProjectSummary"
        >
          {{ isGeneratingSummary ? '生成中...' : '生成项目总结' }}
        </el-button>
      </div>
    </div>

    <div class="rounded-[24px] border border-white/10 bg-white/10 p-5">
      <div class="mb-3 flex items-center justify-between">
        <p class="text-sm font-semibold text-blue-100">AI 预览结果</p>
        <el-button
          v-if="isTaskDecompose && aiPreviewList.length > 0"
          size="small"
          type="success"
          @click="handleCreateTasksFromAI"
        >
          一键生成任务
        </el-button>
      </div>

      <div class="mt-4 flex max-h-[300px] flex-col gap-3 overflow-y-auto">
        <div
          v-if="aiPreviewList.length === 0 && !aiSummary"
          class="text-sm text-blue-200"
        >
          {{ aiMessage || '点击按钮生成 AI 建议' }}
        </div>

        <div
          v-for="(item, index) in aiPreviewList"
          :key="index"
          class="rounded-2xl border border-white/10 bg-white/12 px-4 py-3 text-sm text-blue-50"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-bold text-white">{{ index + 1 }}. {{ item.title }}</p>
              <p class="mt-2 leading-6 text-blue-100">{{ item.description }}</p>
            </div>
            <span class="shrink-0 rounded-full px-3 py-1 text-xs font-bold" :class="priorityClassMap[item.priority]">
              {{ priorityTextMap[item.priority] }}
            </span>
          </div>
          <div class="mt-3 flex flex-wrap gap-2">
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-blue-50"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <div
          v-if="aiSummary"
          class="whitespace-pre-wrap rounded-2xl border border-white/10 bg-white/12 px-4 py-3 text-sm text-blue-50"
        >
          {{ displayedText }}<span v-if="isStreaming" class="ml-0.5 inline-block animate-pulse">|</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { useTaskStore } from '../store/modules/task'
import { useAI } from '../composables/useAI'
import { useTypewriterStream } from '../composables/useTypewriterStream'

const taskStore = useTaskStore()
const { aiStatus, error, decomposeTask, generateDailyPlan, generateProjectSummary } = useAI()
const { displayedText, isStreaming, streamText, cancel, cleanup } = useTypewriterStream()

const aiPrompt = ref('')
const aiPreviewList = ref([])
const aiSummary = ref('')
const aiMessage = ref('点击按钮生成 AI 建议')
const activeAction = ref('')

const priorityTextMap = {
  high: '高',
  medium: '中',
  low: '低'
}

const priorityClassMap = {
  high: 'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-emerald-100 text-emerald-700'
}

const isTaskDecompose = computed(() => aiPreviewList.value.length > 0 && !aiSummary.value)
const isGenerating = computed(() => aiStatus.value === 'loading')
const isDecomposing = computed(() => activeAction.value === 'decompose' && isGenerating.value)
const isGeneratingPlan = computed(
  () => activeAction.value === 'plan' && (isGenerating.value || isStreaming.value)
)
const isGeneratingSummary = computed(
  () => activeAction.value === 'summary' && (isGenerating.value || isStreaming.value)
)

async function handleDecomposeTask() {
  if (!aiPrompt.value.trim()) {
    ElMessage.warning('请输入需求描述')
    return
  }

  activeAction.value = 'decompose'
  cancel()
  aiSummary.value = ''
  displayedText.value = ''
  aiMessage.value = '正在分析你的需求...'

  try {
    const tasks = await decomposeTask(aiPrompt.value)
    aiPreviewList.value = tasks
    aiMessage.value = tasks.length > 0 ? '' : '未生成任务，请重新描述'
  } catch {
    ElMessage.error('生成任务拆解失败')
    console.error('AI 错误:', error.value)
  } finally {
    activeAction.value = ''
  }
}

async function handleGenerateDailyPlan() {
  activeAction.value = 'plan'
  cancel()
  aiPreviewList.value = []
  aiSummary.value = ''
  displayedText.value = ''
  aiMessage.value = '正在生成今日计划...'

  try {
    const plan = await generateDailyPlan(taskStore.tasks)
    aiSummary.value = plan
    aiMessage.value = ''
    await streamText(plan)
  } catch {
    ElMessage.error('生成今日计划失败')
    console.error('AI 错误:', error.value)
  } finally {
    activeAction.value = ''
  }
}

async function handleGenerateProjectSummary() {
  activeAction.value = 'summary'
  cancel()
  aiPreviewList.value = []
  aiSummary.value = ''
  displayedText.value = ''
  aiMessage.value = '正在生成项目总结...'

  try {
    const summary = await generateProjectSummary(taskStore.tasks)
    aiSummary.value = summary
    aiMessage.value = ''
    await streamText(summary)
  } catch {
    ElMessage.error('生成项目总结失败')
    console.error('AI 错误:', error.value)
  } finally {
    activeAction.value = ''
  }
}

function handleCreateTasksFromAI() {
  if (aiPreviewList.value.length === 0) {
    ElMessage.warning('没有任务可以生成')
    return
  }

  let successCount = 0

  aiPreviewList.value.forEach((task) => {
    try {
      taskStore.addTask({
        title: task.title?.trim() || '未命名 AI 任务',
        description: task.description || '',
        status: 'todo',
        priority: task.priority || 'medium',
        assignee: task.assignee || '未分配',
        tags: Array.isArray(task.tags) && task.tags.length > 0 ? task.tags : ['AI生成'],
        dueDate: task.dueDate || ''
      })
      successCount++
    } catch (error) {
      console.error('添加任务失败:', error)
    }
  })

  if (successCount > 0) {
    ElMessage.success(`成功生成 ${successCount} 个任务`)
    aiPreviewList.value = []
    aiPrompt.value = ''
  } else {
    ElMessage.error('生成任务失败')
  }
}

onBeforeUnmount(() => {
  cleanup()
})
</script>
