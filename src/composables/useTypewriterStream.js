import { ref } from 'vue'

function wait(delay) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, delay)
  })
}

export function useTypewriterStream() {
  const displayedText = ref('')
  const isStreaming = ref(false)
  let streamToken = 0

  async function streamText(text, speed = 24) {
    const currentToken = streamToken + 1
    streamToken = currentToken
    displayedText.value = ''
    isStreaming.value = true

    for (const char of [...text]) {
      if (currentToken !== streamToken) return
      displayedText.value += char
      await wait(speed)
    }

    if (currentToken === streamToken) {
      isStreaming.value = false
    }
  }

  function cancel() {
    streamToken += 1
    isStreaming.value = false
  }

  function cleanup() {
    cancel()
    displayedText.value = ''
  }

  return {
    displayedText,
    isStreaming,
    streamText,
    cancel,
    cleanup
  }
}
