import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTaskStore } from './task'

const STORAGE_KEY = 'flowboard_tasks'

function createMemoryStorage() {
  const data = new Map()

  return {
    getItem: vi.fn((key) => (data.has(key) ? data.get(key) : null)),
    setItem: vi.fn((key, value) => {
      data.set(key, String(value))
    }),
    removeItem: vi.fn((key) => {
      data.delete(key)
    }),
    clear: vi.fn(() => {
      data.clear()
    })
  }
}

function seedTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

describe('taskStore', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage())
    setActivePinia(createPinia())
  })

  it('moveTask supports sorting within the same column', () => {
    seedTasks([
      { id: 1, title: '任务 A', status: 'todo', priority: 'medium', sort: 1 },
      { id: 2, title: '任务 B', status: 'todo', priority: 'medium', sort: 2 },
      { id: 3, title: '任务 C', status: 'todo', priority: 'medium', sort: 3 }
    ])

    const taskStore = useTaskStore()

    taskStore.moveTask(3, 'todo', ['3', '1', '2'])

    expect(taskStore.getTasksByStatus('todo').map((task) => task.id)).toEqual([3, 1, 2])
    expect(taskStore.getTaskById(3).sort).toBe(1)
    expect(taskStore.getTaskById(1).sort).toBe(2)
    expect(taskStore.getTaskById(2).sort).toBe(3)
    expect(localStorage.setItem).toHaveBeenCalled()
  })

  it('moveTask supports moving tasks across columns', () => {
    seedTasks([
      { id: 1, title: '任务 A', status: 'todo', priority: 'medium', sort: 1 },
      { id: 2, title: '任务 B', status: 'todo', priority: 'medium', sort: 2 },
      { id: 3, title: '任务 C', status: 'doing', priority: 'medium', sort: 1 }
    ])

    const taskStore = useTaskStore()

    taskStore.moveTask(1, 'doing', ['3', '1'])

    expect(taskStore.getTaskById(1).status).toBe('doing')
    expect(taskStore.getTasksByStatus('doing').map((task) => task.id)).toEqual([3, 1])
    expect(taskStore.getTaskById(3).sort).toBe(1)
    expect(taskStore.getTaskById(1).sort).toBe(2)
    expect(taskStore.getTasksByStatus('todo').map((task) => task.id)).toEqual([2])
    expect(taskStore.getTaskById(2).sort).toBe(1)
  })

  it('importTasks validates imported data and falls back to default fields', () => {
    const taskStore = useTaskStore()

    taskStore.importTasks([
      {
        id: 1,
        title: '  有效任务  ',
        status: 'unknown',
        priority: 'urgent',
        tags: 'not-array'
      },
      {
        id: 2,
        title: ''
      }
    ])

    expect(taskStore.tasks).toHaveLength(1)
    expect(taskStore.tasks[0]).toMatchObject({
      title: '有效任务',
      status: 'todo',
      priority: 'medium',
      tags: []
    })
  })
})
