import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MockAIService } from './MockAIService'

describe('MockAIService', () => {
  beforeEach(() => {
    vi.stubGlobal('window', globalThis)
  })

  it('decomposeTask returns structured task objects', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const aiService = new MockAIService()

    const tasks = await aiService.decomposeTask('开发登录模块')

    expect(tasks.length).toBeGreaterThan(0)
    expect(tasks[0]).toEqual(
      expect.objectContaining({
        title: expect.any(String),
        description: expect.any(String),
        priority: expect.stringMatching(/^(high|medium|low)$/),
        assignee: expect.any(String),
        tags: expect.any(Array),
        dueDate: expect.any(String)
      })
    )
    expect(tasks[0].tags).toContain('AI生成')
  })

  it('decomposeTask returns an empty array for blank input', async () => {
    const aiService = new MockAIService()

    await expect(aiService.decomposeTask('   ')).resolves.toEqual([])
  })
})
