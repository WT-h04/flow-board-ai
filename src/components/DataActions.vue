<template>
  <div class="flex flex-wrap gap-2">
    <el-button class="!rounded-2xl" @click="handleExport">导出 JSON</el-button>
    <el-button class="!rounded-2xl" @click="triggerImport">导入 JSON</el-button>
    <el-button class="!rounded-2xl" type="warning" plain @click="handleReset">
      重置示例
    </el-button>

    <input
      ref="fileInputRef"
      class="hidden"
      type="file"
      accept="application/json,.json"
      @change="handleImport"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useTaskStore } from '../store/modules/task'

const taskStore = useTaskStore()
const fileInputRef = ref(null)

function handleExport() {
  const data = JSON.stringify(taskStore.exportTasks(), null, 2)
  const blob = new Blob([data], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)

  link.href = url
  link.download = `flowboard-tasks-${date}.json`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  window.setTimeout(() => {
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, 0)
  ElMessage.success('任务数据已导出')
}

function triggerImport() {
  fileInputRef.value?.click()
}

async function handleImport(event) {
  const file = event.target.files?.[0]
  event.target.value = ''

  if (!file) return

  try {
    const text = await file.text()
    const data = JSON.parse(text)
    taskStore.importTasks(data)
    ElMessage.success('任务数据导入成功')
  } catch (error) {
    ElMessage.error(error.message || '导入失败，请检查 JSON 文件格式')
  }
}

async function handleReset() {
  try {
    await ElMessageBox.confirm(
      '重置后会清空当前任务，并恢复默认示例任务。确定继续吗？',
      '重置任务数据',
      {
        type: 'warning',
        confirmButtonText: '确认重置',
        cancelButtonText: '取消'
      }
    )

    taskStore.resetTasks()
    ElMessage.success('已恢复默认示例任务')
  } catch {
    // 用户取消时不需要提示
  }
}
</script>
