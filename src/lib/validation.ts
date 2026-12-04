export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function validateOptionalUrl(value: string, field: string): void {
  const trimmed = value.trim()
  if (!trimmed) return
  if (!isSafeHttpUrl(trimmed)) {
    throw new Error(`${field} должна начинаться с http:// или https://`)
  }
}
