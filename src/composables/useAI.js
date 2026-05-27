import { ref } from 'vue'
import { createAIService } from '../services/ai'

const aiService = createAIService('mock')

export function useAI() {
  const aiStatus = ref('idle')
  const error = ref(null)

  async function runAIRequest(request) {
    aiStatus.value = 'loading'
    error.value = null

    try {
      const result = await request()
      aiStatus.value = 'done'
      return result
    } catch (requestError) {
      error.value = requestError
      aiStatus.value = 'error'
      throw requestError
    }
  }

  function decomposeTask(prompt) {
    return runAIRequest(() => aiService.decomposeTask(prompt))
  }

  function generateDailyPlan(tasks) {
    return runAIRequest(() => aiService.generateDailyPlan(tasks))
  }

  function generateProjectSummary(tasks) {
    return runAIRequest(() => aiService.generateProjectSummary(tasks))
  }

  return {
    aiStatus,
    error,
    decomposeTask,
    generateDailyPlan,
    generateProjectSummary
  }
}
