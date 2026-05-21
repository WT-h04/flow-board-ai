export function getStorage(key, fallback) {
  const value = localStorage.getItem(key)

  if (!value) return fallback

  try {
    return JSON.parse(value)
  } catch (error) {
    console.warn(`Failed to parse localStorage item: ${key}`, error)
    return fallback
  }
}

export function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}
