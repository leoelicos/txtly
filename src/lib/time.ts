export function formatUpdated(timestamp: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 45) return 'Just now'
  if (seconds < 3600) {
    const minutes = Math.round(seconds / 60)
    return minutes === 1 ? '1 min ago' : `${minutes} min ago`
  }
  if (seconds < 86400) {
    const hours = Math.round(seconds / 3600)
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`
  }
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
