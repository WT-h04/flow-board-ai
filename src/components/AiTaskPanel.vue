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
        placeholder="例如：我要做一个商城后台的商品管理模块"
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

        <!-- 任务拆解预览 -->
        <div
          v-for="(item, index) in aiPreviewList"
          :key="index"
          class="rounded-2xl border border-white/10 bg-white/12 px-4 py-3 text-sm text-blue-50"
        >
          {{ index + 1 }}. {{ item }}
        </div>

        <!-- 计划/总结预览 -->
        <div
          v-if="aiSummary"
          class="whitespace-pre-wrap rounded-2xl border border-white/10 bg-white/12 px-4 py-3 text-sm text-blue-50"
        >
          {{ aiSummary }}
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useTaskStore } from '../store/modules/task'
import {
  aiDecomposeTask,
  aiGenerateDailyPlan,
  aiGenerateProjectSummary
} from '../api/ai'

const taskStore = useTaskStore()

const aiPrompt = ref('')
const aiPreviewList = ref([])
const aiSummary = ref('')
const aiMessage = ref('点击按钮生成 AI 建议')
const isDecomposing = ref(false)
const isGeneratingPlan = ref(false)
const isGeneratingSummary = ref(false)

const isTaskDecompose = computed(() => aiPreviewList.value.length > 0 && !aiSummary.value)

async function handleDecomposeTask() {
  if (!aiPrompt.value.trim()) {
    ElMessage.warning('请输入需求描述')
    return
  }

  isDecomposing.value = true
  aiSummary.value = ''
  aiMessage.value = '正在分析您的需求...'

  try {
    const tasks = await aiDecomposeTask(aiPrompt.value)
    aiPreviewList.value = tasks
    aiMessage.value = tasks.length > 0 ? '' : '未生成任务，请重新描述'
  } catch (error) {
    ElMessage.error('生成任务拆解失败')
    console.error('AI错误:', error)
  } finally {
    isDecomposing.value = false
  }
}

async function handleGenerateDailyPlan() {
  isGeneratingPlan.value = true
  aiPreviewList.value = []
  aiMessage.value = '正在生成今日计划...'

  try {
    const todoTasks = taskStore.getTasksByStatus('todo')
    const doingTasks = taskStore.getTasksByStatus('doing')
    const plan = await aiGenerateDailyPlan(todoTasks, doingTasks)
    aiSummary.value = plan
  } catch (error) {
    ElMessage.error('生成今日计划失败')
    console.error('AI错误:', error)
  } finally {
    isGeneratingPlan.value = false
  }
}

async function handleGenerateProjectSummary() {
  isGeneratingSummary.value = true
  aiPreviewList.value = []
  aiMessage.value = '正在生成项目总结...'

  try {
    const doneTasks = taskStore.getTasksByStatus('done')
    const allTasks = taskStore.tasks
    const summary = await aiGenerateProjectSummary(doneTasks, allTasks)
    aiSummary.value = summary
  } catch (error) {
    ElMessage.error('生成项目总结失败')
    console.error('AI错误:', error)
  } finally {
    isGeneratingSummary.value = false
  }
}

function handleCreateTasksFromAI() {
  if (aiPreviewList.value.length === 0) {
    ElMessage.warning('没有任务可以生成')
    return
  }

  let successCount = 0

  aiPreviewList.value.forEach((title) => {
    try {
      taskStore.addTask({
        title: title.trim(),
        description: '',
        status: 'todo',
        priority: 'medium',
        assignee: '未分配',
        tags: ['AI生成'],
        dueDate: ''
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
</script>
