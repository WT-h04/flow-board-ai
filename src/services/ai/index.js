import { MockAIService } from './MockAIService'

export function createAIService(provider = 'mock') {
  if (provider === 'mock') {
    return new MockAIService()
  }

  if (provider === 'openai') {
    throw new Error('OpenAI provider is reserved but not implemented.')
  }

  throw new Error(`Unsupported AI provider: ${provider}`)
}
