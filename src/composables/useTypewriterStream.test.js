import { describe, expect, it, vi } from 'vitest'
import { useTypewriterStream } from './useTypewriterStream'

describe('useTypewriterStream', () => {
  it('streams text character by character and cleans up state', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)

    const { displayedText, isStreaming, streamText, cleanup } = useTypewriterStream()
    const streamPromise = streamText('你好AI', 10)

    expect(isStreaming.value).toBe(true)
    expect(displayedText.value).toBe('你')

    await vi.advanceTimersByTimeAsync(10)
    expect(displayedText.value).toBe('你好')

    await vi.advanceTimersByTimeAsync(30)
    await streamPromise
    expect(displayedText.value).toBe('你好AI')
    expect(isStreaming.value).toBe(false)

    cleanup()
    expect(displayedText.value).toBe('')
    expect(isStreaming.value).toBe(false)

    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
})
