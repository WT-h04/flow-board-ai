<template>
  <el-drawer
    v-model="visible"
    :title="isEdit ? '编辑任务' : '新建任务'"
    size="420px"
    destroy-on-close
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
      <el-form-item label="标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入任务标题" />
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="4"
          resize="none"
          placeholder="请输入任务描述"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" class="w-full" placeholder="请选择状态">
          <el-option label="待处理" value="todo" />
          <el-option label="进行中" value="doing" />
          <el-option label="待验收" value="review" />
          <el-option label="已完成" value="done" />
        </el-select>
      </el-form-item>

      <el-form-item label="优先级" prop="priority">
        <el-select v-model="formData.priority" class="w-full" placeholder="请选择优先级">
          <el-option label="高" value="high" />
          <el-option label="中" value="medium" />
          <el-option label="低" value="low" />
        </el-select>
      </el-form-item>

      <el-form-item label="负责人" prop="assignee">
        <el-select
          v-model="formData.assignee"
          class="w-full"
          filterable
          allow-create
          default-first-option
          placeholder="请选择或输入负责人"
        >
          <el-option label="张三" value="张三" />
          <el-option label="李四" value="李四" />
          <el-option label="王五" value="王五" />
        </el-select>
      </el-form-item>

      <el-form-item label="标签">
        <div class="flex flex-wrap gap-2">
          <el-tag
            v-for="tag in formData.tags"
            :key="tag"
            closable
            type="info"
            @close="removeTag(tag)"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="tagInputVisible"
            ref="tagInputRef"
            v-model="tagInputValue"
            class="!w-24"
            size="small"
            @keyup.enter="confirmTag"
            @blur="confirmTag"
          />
          <el-button v-else size="small" @click="showTagInput">添加标签</el-button>
        </div>
      </el-form-item>

      <el-form-item label="截止日期" prop="dueDate">
        <el-date-picker
          v-model="formData.dueDate"
          class="!w-full"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择截止日期"
        />
        <p
          v-if="dueDateNotice.text"
          class="mt-2 text-xs font-semibold"
          :class="dueDateNotice.className"
        >
          {{ dueDateNotice.text }}
        </p>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="flex items-center justify-between gap-3">
        <el-button v-if="isEdit" type="danger" plain @click="handleDelete">删除任务</el-button>
        <span v-else></span>
        <div class="flex gap-3">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  task: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'submit', 'delete'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isEdit = computed(() => Boolean(props.task?.id))
const formRef = ref(null)
const tagInputRef = ref(null)
const tagInputVisible = ref(false)
const tagInputValue = ref('')

const formData = reactive({
  id: null,
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assignee: '',
  tags: [],
  dueDate: '',
  createTime: '',
  sort: 1
})

const rules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  assignee: [{ required: true, message: '请选择或输入负责人', trigger: 'change' }]
}

const dueDateNotice = computed(() => {
  if (!formData.dueDate || formData.status === 'done') {
    return {
      text: '',
      className: ''
    }
  }

  const distance = getDateDistance(formData.dueDate)

  if (distance < 0) {
    return {
      text: '该任务已逾期，请尽快处理或调整截止日期',
      className: 'text-rose-600'
    }
  }

  if (distance === 0) {
    return {
      text: '该任务今日到期，请优先确认处理进度',
      className: 'text-amber-600'
    }
  }

  if (distance <= 3) {
    return {
      text: `该任务将在 ${distance} 天后到期，请提前安排处理`,
      className: 'text-orange-600'
    }
  }

  return {
    text: '',
    className: ''
  }
})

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

function resetForm() {
  formData.id = null
  formData.title = ''
  formData.description = ''
  formData.status = 'todo'
  formData.priority = 'medium'
  formData.assignee = ''
  formData.tags = []
  formData.dueDate = ''
  formData.createTime = ''
  formData.sort = 1
  tagInputVisible.value = false
  tagInputValue.value = ''
  formRef.value?.clearValidate()
}

function fillForm(task) {
  formData.id = task.id
  formData.title = task.title
  formData.description = task.description
  formData.status = task.status
  formData.priority = task.priority
  formData.assignee = task.assignee
  formData.tags = [...(task.tags || [])]
  formData.dueDate = task.dueDate
  formData.createTime = task.createTime
  formData.sort = task.sort
  tagInputVisible.value = false
  tagInputValue.value = ''
  formRef.value?.clearValidate()
}

function showTagInput() {
  tagInputVisible.value = true
  nextTick(() => {
    tagInputRef.value?.focus()
  })
}

function confirmTag() {
  const tag = tagInputValue.value.trim()

  if (tag && !formData.tags.includes(tag)) {
    formData.tags.push(tag)
  }

  tagInputVisible.value = false
  tagInputValue.value = ''
}

function removeTag(tag) {
  formData.tags = formData.tags.filter((item) => item !== tag)
}

function handleCancel() {
  visible.value = false
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  emit('submit', {
    id: formData.id,
    title: formData.title,
    description: formData.description,
    status: formData.status,
    priority: formData.priority,
    assignee: formData.assignee,
    tags: [...formData.tags],
    dueDate: formData.dueDate,
    createTime: formData.createTime,
    sort: formData.sort
  })

  visible.value = false
}

async function handleDelete() {
  await ElMessageBox.confirm(`确定删除任务“${formData.title}”吗？`, '删除任务', {
    type: 'warning'
  })

  emit('delete', formData.id)
  visible.value = false
  ElMessage.success('删除成功')
}

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return

    if (props.task) {
      fillForm(props.task)
    } else {
      resetForm()
    }
  }
)
</script>
