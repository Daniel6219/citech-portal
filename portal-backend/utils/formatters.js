export const formatDueDate = (date) => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
}

export const formatRelativeTime = (date) => {
  const now = Date.now()
  const then = new Date(date).getTime()
  const diffMs = now - then
  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMinutes < 1) return "Just now"
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`
  if (diffDays === 1) return "Yesterday"
  return `${diffDays} days ago`
}

export const calculateAttendanceRate = (records) => {
  if (!records.length) return "0%"

  const presentCount = records.filter((record) => record.status === "present").length
  const rate = Math.round((presentCount / records.length) * 100)
  return `${rate}%`
}
