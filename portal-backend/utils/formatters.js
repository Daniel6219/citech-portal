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

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export const dayName = (dayIndex) => DAY_NAMES[dayIndex] || ""

/** Converts a 24h "HH:MM" time to the "hh:mm AM/PM" display format. */
export const formatTime12h = (time) => {
  if (!time) return ""
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(time).trim())
  if (!match) return String(time)
  let hours = Number(match[1])
  const minutes = match[2]
  const meridiem = hours >= 12 ? "PM" : "AM"
  hours = hours % 12 || 12
  return `${hours}:${minutes} ${meridiem}`
}

/**
 * Normalises the course `schedule` field, which is an array of
 * { day, startTime, endTime } slots in the new model. Legacy single-object
 * schedules ({ time, room, type, dayOfWeek }) are converted so the existing
 * Dashboard keeps working with older data.
 */
export const normalizeSchedule = (raw) => {
  if (Array.isArray(raw)) {
    return raw
      .map((slot) => {
        if (!slot) return null
        return {
          day: slot.day || dayName(slot.dayOfWeek) || "",
          startTime: slot.startTime || slot.time || "",
          endTime: slot.endTime || "",
        }
      })
      .filter((slot) => slot && slot.day)
  }

  if (raw && typeof raw === "object" && (raw.time || raw.day)) {
    return [
      {
        day: raw.day || dayName(raw.dayOfWeek) || "",
        startTime: raw.time || "",
        endTime: "",
      },
    ].filter((slot) => slot.day)
  }

  return []
}
