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
    '添加上下架切换状态'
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
  '完善用户交互和样式',
  '进行测试和缺陷修复',
  '部署上线和性能优化'
]

/**
 * AI 任务拆解 - 根据用户需求返回任务列表
 * @param {string} requirement - 用户输入的需求
 * @returns {Promise<string[]>} - 返回任务标题数组
 */
export async function aiDecomposeTask(requirement) {
  return new Promise((resolve) => {
    // 模拟 API 调用延迟（200-400ms）
    setTimeout(() => {
      if (!requirement || requirement.trim() === '') {
        resolve([])
        return
      }

      // 检查是否匹配模板
      for (const [keyword, tasks] of Object.entries(taskDecomposeTemplates)) {
        if (requirement.includes(keyword)) {
          resolve([...tasks])
          return
        }
      }

      // 返回通用任务拆解
      const taskCount = Math.floor(Math.random() * 3) + 3 // 3-5 个任务
      resolve(genericTaskTemplates.slice(0, taskCount))
    }, Math.random() * 200 + 200)
  })
}

/**
 * AI 生成今日计划
 * @param {Array} todoTasks - 待处理任务
 * @param {Array} doingTasks - 进行中任务
 * @returns {Promise<string>} - 返回计划建议
 */
export async function aiGenerateDailyPlan(todoTasks, doingTasks) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalTodo = todoTasks.length
      const totalDoing = doingTasks.length
      const highPriorityTodo = todoTasks.filter((t) => t.priority === 'high').length

      let plan = ''

      if (totalTodo === 0 && totalDoing === 0) {
        plan = '🎉 恭喜！今天没有待处理任务，可以休息或开始新任务。'
      } else if (totalTodo === 0) {
        plan = `✅ 当前进行中任务 ${totalDoing} 个，建议继续推进完成。`
      } else if (highPriorityTodo > 0) {
        const topTask = todoTasks.find((t) => t.priority === 'high')
        plan = `⚡ 今天有 ${highPriorityTodo} 个高优先级任务待处理，建议优先完成「${topTask.title}」，然后处理其他 ${totalTodo - 1} 个任务。当前还在进行 ${totalDoing} 个任务。`
      } else {
        plan = `📋 今天有 ${totalTodo} 个中低优先级任务待处理，建议均匀分配时间。当前进行中任务 ${totalDoing} 个，建议先完成它们再开启新任务。`
      }

      resolve(plan)
    }, 300)
  })
}

/**
 * AI 生成项目总结
 * @param {Array} doneTasks - 已完成任务
 * @param {Array} allTasks - 所有任务
 * @returns {Promise<string>} - 返回项目总结
 */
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

      let summary = `📊 项目进度总结：\n\n`
      summary += `✅ 已完成：${doneCount} 个任务（${doneList}）\n`
      summary += `⏳ 进行中：${doingTasks.length} 个任务\n`
      summary += `👀 待验收：${reviewTasks.length} 个任务\n`
      summary += `📝 待处理：${todoTasks.length} 个任务\n\n`
      summary += `总完成率：${completionRate}%\n`

      if (completionRate >= 80) {
        summary += `🎉 项目进度良好，再接再厉！`
      } else if (completionRate >= 50) {
        summary += `💪 项目已过半，建议加快进度。`
      } else {
        summary += `⚠️ 项目完成度较低，建议优先处理高优先级任务。`
      }

      resolve(summary)
    }, 350)
  })
}