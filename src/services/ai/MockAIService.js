const taskDecomposeTemplates = {
  登录模块: [
    {
      title: '设计登录页面布局和样式',
      description: '完成登录页表单区域、品牌信息、按钮状态和响应式布局。',
      priority: 'medium',
      tags: ['登录', 'UI']
    },
    {
      title: '添加用户名和密码表单校验',
      description: '校验必填项、密码长度和错误提示，避免无效登录请求。',
      priority: 'high',
      tags: ['表单', '校验']
    },
    {
      title: '封装登录接口调用',
      description: '整理登录请求参数、响应处理和失败提示，方便后续替换真实接口。',
      priority: 'high',
      tags: ['接口', '登录']
    },
    {
      title: '实现 token 存储和刷新',
      description: '保存登录凭证，处理刷新后的状态恢复和过期清理。',
      priority: 'medium',
      tags: ['鉴权']
    },
    {
      title: '实现路由守卫和权限判断',
      description: '拦截未登录访问，并根据登录状态控制页面跳转。',
      priority: 'medium',
      tags: ['路由', '权限']
    }
  ],
  商品管理: [
    {
      title: '设计商品列表页面布局',
      description: '规划表格字段、操作区、分页和列表空状态。',
      priority: 'high',
      tags: ['商品', '列表']
    },
    {
      title: '实现商品搜索和筛选功能',
      description: '支持按商品名称、分类和状态筛选，并联动刷新列表。',
      priority: 'medium',
      tags: ['搜索', '筛选']
    },
    {
      title: '创建新增商品表单组件',
      description: '封装商品名称、价格、库存、分类等字段，支持校验和提交。',
      priority: 'high',
      tags: ['表单', '商品']
    },
    {
      title: '实现编辑和删除功能',
      description: '支持商品信息回显、更新提交和删除二次确认。',
      priority: 'medium',
      tags: ['CRUD']
    },
    {
      title: '添加上下架状态切换',
      description: '在列表中快速切换商品上下架状态，并同步更新展示。',
      priority: 'low',
      tags: ['状态']
    }
  ],
  支付功能: [
    {
      title: '设计支付流程和页面',
      description: '梳理确认订单、选择支付方式、支付结果页等关键节点。',
      priority: 'high',
      tags: ['支付', '流程']
    },
    {
      title: '集成支付网关 SDK',
      description: '按支付渠道要求完成 SDK 初始化和调起支付。',
      priority: 'high',
      tags: ['SDK', '支付']
    },
    {
      title: '实现订单创建和支付记录',
      description: '记录订单号、支付状态、金额和支付时间，便于后续查询。',
      priority: 'medium',
      tags: ['订单']
    },
    {
      title: '处理支付回调和确认',
      description: '根据回调结果更新订单状态，并处理成功、失败和超时场景。',
      priority: 'high',
      tags: ['回调']
    },
    {
      title: '实现退款和异常处理',
      description: '补充退款入口、异常提示和失败重试说明。',
      priority: 'medium',
      tags: ['退款', '异常']
    }
  ],
  用户中心: [
    {
      title: '设计用户信息展示页面',
      description: '展示头像、昵称、联系方式和账户基础信息。',
      priority: 'medium',
      tags: ['用户', '资料']
    },
    {
      title: '实现个人资料编辑功能',
      description: '支持昵称、手机号、头像等信息修改和校验。',
      priority: 'medium',
      tags: ['编辑']
    },
    {
      title: '创建地址管理模块',
      description: '支持新增、编辑、删除和设置默认地址。',
      priority: 'high',
      tags: ['地址']
    },
    {
      title: '实现订单历史查询',
      description: '按订单状态、时间范围和关键词筛选历史订单。',
      priority: 'medium',
      tags: ['订单']
    },
    {
      title: '添加账户安全设置',
      description: '补充密码修改、绑定信息和安全提示。',
      priority: 'low',
      tags: ['安全']
    }
  ]
}

const genericTaskTemplates = [
  {
    title: '完成需求分析和原型设计',
    description: '梳理核心使用场景、页面结构和关键交互流程。',
    priority: 'high',
    tags: ['需求', '原型']
  },
  {
    title: '实现核心功能开发',
    description: '完成主流程功能、状态管理和必要的数据处理。',
    priority: 'high',
    tags: ['开发']
  },
  {
    title: '完善用户交互和页面样式',
    description: '补齐加载、空状态、错误提示和响应式表现。',
    priority: 'medium',
    tags: ['交互', 'UI']
  },
  {
    title: '进行测试和缺陷修复',
    description: '验证核心路径，修复边界场景和控制台错误。',
    priority: 'medium',
    tags: ['测试']
  },
  {
    title: '部署上线和性能优化',
    description: '完成构建验证、资源检查和上线前体验优化。',
    priority: 'low',
    tags: ['部署', '优化']
  }
]

function wait(delay) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, delay)
  })
}

function createAITask(task) {
  return {
    title: task.title || '未命名 AI 任务',
    description: task.description || '由 AI 根据当前需求生成的待办任务。',
    priority: ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium',
    assignee: task.assignee || '未分配',
    tags: Array.isArray(task.tags) && task.tags.length > 0 ? ['AI生成', ...task.tags] : ['AI生成'],
    dueDate: task.dueDate || ''
  }
}

export class MockAIService {
  async decomposeTask(prompt) {
    await wait(Math.random() * 200 + 200)

    if (!prompt || prompt.trim() === '') {
      return []
    }

    for (const [keyword, tasks] of Object.entries(taskDecomposeTemplates)) {
      if (prompt.includes(keyword)) {
        return tasks.map(createAITask)
      }
    }

    const taskCount = Math.floor(Math.random() * 3) + 3
    return genericTaskTemplates.slice(0, taskCount).map(createAITask)
  }

  async generateDailyPlan(tasks) {
    await wait(300)

    const todoTasks = tasks.filter((task) => task.status === 'todo')
    const doingTasks = tasks.filter((task) => task.status === 'doing')
    const totalTodo = todoTasks.length
    const totalDoing = doingTasks.length
    const highPriorityTodo = todoTasks.filter((task) => task.priority === 'high').length

    if (totalTodo === 0 && totalDoing === 0) {
      return '今日没有待处理或进行中的任务，可以整理需求、复盘已完成事项，或开始规划下一批任务。'
    }

    if (totalTodo === 0) {
      return `当前有 ${totalDoing} 个进行中的任务，建议优先推进这些任务完成，再开启新的工作。`
    }

    if (highPriorityTodo > 0) {
      const topTask = todoTasks.find((task) => task.priority === 'high')
      return `今天有 ${highPriorityTodo} 个高优先级任务待处理，建议优先完成「${topTask.title}」，再处理其他 ${Math.max(totalTodo - 1, 0)} 个待办任务。当前还有 ${totalDoing} 个任务正在进行中，注意控制并行数量。`
    }

    return `今天有 ${totalTodo} 个中低优先级任务待处理，建议先完成进行中的 ${totalDoing} 个任务，再按截止时间安排新的待办。`
  }

  async generateProjectSummary(tasks) {
    await wait(350)

    const doneTasks = tasks.filter((task) => task.status === 'done')
    const doingTasks = tasks.filter((task) => task.status === 'doing')
    const reviewTasks = tasks.filter((task) => task.status === 'review')
    const todoTasks = tasks.filter((task) => task.status === 'todo')
    const doneCount = doneTasks.length
    const totalCount = tasks.length
    const completionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

    const doneTitles = doneTasks.slice(0, 3).map((task) => `「${task.title}」`)
    const doneList =
      doneTitles.length > 0
        ? doneTitles.join('、') + (doneTasks.length > 3 ? ` 等 ${doneTasks.length} 项` : '')
        : '暂无'

    let summary = `项目进度总结：\n\n`
    summary += `已完成：${doneCount} 个任务（${doneList}）\n`
    summary += `进行中：${doingTasks.length} 个任务\n`
    summary += `待验收：${reviewTasks.length} 个任务\n`
    summary += `待处理：${todoTasks.length} 个任务\n\n`
    summary += `总完成率：${completionRate}%\n`

    if (completionRate >= 80) {
      summary += `项目进度良好，建议继续收尾并补充验收细节。`
    } else if (completionRate >= 50) {
      summary += `项目已经过半，建议优先处理进行中和待验收任务。`
    } else {
      summary += `项目完成度偏低，建议先拆解高优先级任务并减少并行工作。`
    }

    return summary
  }
}
