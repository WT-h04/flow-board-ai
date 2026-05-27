const taskDecomposeTemplates = {
  登录模块: [
    '设计登录页面布局和样式',
    '添加用户名和密码表单校验',
    '封装登录接口调用',
    '实现 token 存储和刷新',
    '实现路由守卫和权限判断'
  ],
  商品管理: [
    '设计商品列表页面布局',
    '实现商品搜索和筛选功能',
    '创建新增商品表单组件',
    '实现编辑和删除功能',
    '添加上下架状态切换'
  ],
  支付功能: [
    '设计支付流程和页面',
    '集成支付网关 SDK',
    '实现订单创建和支付记录',
    '处理支付回调和确认',
    '实现退款和异常处理'
  ],
  用户中心: [
    '设计用户信息展示页面',
    '实现个人资料编辑功能',
    '创建地址管理模块',
    '实现订单历史查询',
    '添加账户安全设置'
  ]
}

const genericTaskTemplates = [
  '完成需求分析和原型设计',
  '实现核心功能开发',
  '完善用户交互和页面样式',
  '进行测试和缺陷修复',
  '部署上线和性能优化'
]

export async function aiDecomposeTask(requirement) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!requirement || requirement.trim() === '') {
        resolve([])
        return
      }

      for (const [keyword, tasks] of Object.entries(taskDecomposeTemplates)) {
        if (requirement.includes(keyword)) {
          resolve([...tasks])
          return
        }
      }

      const taskCount = Math.floor(Math.random() * 3) + 3
      resolve(genericTaskTemplates.slice(0, taskCount))
    }, Math.random() * 200 + 200)
  })
}

export async function aiGenerateDailyPlan(todoTasks, doingTasks) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalTodo = todoTasks.length
      const totalDoing = doingTasks.length
      const highPriorityTodo = todoTasks.filter((t) => t.priority === 'high').length

      let plan = ''

      if (totalTodo === 0 && totalDoing === 0) {
        plan = '今日没有待处理或进行中的任务，可以整理需求、复盘已完成事项，或开始规划下一批任务。'
      } else if (totalTodo === 0) {
        plan = `当前有 ${totalDoing} 个进行中的任务，建议优先推进这些任务完成，再开启新的工作。`
      } else if (highPriorityTodo > 0) {
        const topTask = todoTasks.find((t) => t.priority === 'high')
        plan = `今天有 ${highPriorityTodo} 个高优先级任务待处理，建议优先完成「${topTask.title}」，再处理其他 ${Math.max(totalTodo - 1, 0)} 个待办任务。当前还有 ${totalDoing} 个任务正在进行中，注意控制并行数量。`
      } else {
        plan = `今天有 ${totalTodo} 个中低优先级任务待处理，建议先完成进行中的 ${totalDoing} 个任务，再按截止时间安排新的待办。`
      }

      resolve(plan)
    }, 300)
  })
}

export async function aiGenerateProjectSummary(doneTasks, allTasks) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const doneCount = doneTasks.length
      const totalCount = allTasks.length
      const completionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

      const doingTasks = allTasks.filter((t) => t.status === 'doing')
      const reviewTasks = allTasks.filter((t) => t.status === 'review')
      const todoTasks = allTasks.filter((t) => t.status === 'todo')

      const doneTitles = doneTasks.slice(0, 3).map((t) => `「${t.title}」`)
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

      resolve(summary)
    }, 350)
  })
}
