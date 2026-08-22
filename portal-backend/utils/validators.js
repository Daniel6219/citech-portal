import mongoose from "mongoose"
import { demoMode } from "./demo.js"

export const SEMESTERS = ["First", "Second"]
export const ENROLLMENT_STATUSES = ["Open", "Closed"]
export const SCHEDULE_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]
export const TIME_24H = /^([01]\d|2[0-3]):[0-5]\d$/
export const SESSION_PATTERN = /^\d{4}\/\d{4}$/

export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export const isMongoId = (id) => mongoose.isObjectIdOrHexString(String(id || ""))

/**
 * Validates a course / user id. Demo mode uses string ids like "c1" or
 * "student-1"; the live (MongoDB) path requires a valid ObjectId.
 */
export const isValidId = (id) => {
  if (id === undefined || id === null || String(id).trim() === "") return false
  if (demoMode()) {
    return String(id).trim().length > 0 && !String(id).includes(" ")
  }
  return isMongoId(id)
}

/** Validates and normalises the `page`/`limit`/`search`/`semester` list query. */
export const parseListQuery = (query = {}) => {
  const rawPage = Number.parseInt(query.page, 10)
  const rawLimit = Number.parseInt(query.limit, 10)

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1
  const limit = Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 50 ? rawLimit : 12
  const search = typeof query.search === "string" ? query.search.trim().slice(0, 100) : ""

  let semester = ""
  if (typeof query.semester === "string" && query.semester.trim() !== "") {
    const match = SEMESTERS.find(
      (value) => value.toLowerCase() === query.semester.trim().toLowerCase()
    )
    if (!match) {
      return { error: { message: `Invalid semester. Allowed values: ${SEMESTERS.join(", ")}` } }
    }
    semester = match
  }

  return { page, limit, search, semester }
}

/**
 * Validates a course create/update payload.
 * Returns { value, errors } where `errors` is null when the payload is valid.
 */
export const normalizeCourseInput = (body = {}) => {
  const errors = {}

  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : ""
  if (!code) {
    errors.code = "Course code is required"
  } else if (!/^[A-Z0-9][A-Z0-9 -]{1,19}$/.test(code)) {
    errors.code = "Code must be 2-20 characters using letters, numbers, spaces or dashes"
  }

  const title = typeof body.title === "string" ? body.title.trim() : ""
  if (!title) {
    errors.title = "Course title is required"
  } else if (title.length < 3 || title.length > 120) {
    errors.title = "Title must be between 3 and 120 characters"
  }

  const description = typeof body.description === "string" ? body.description.trim() : ""
  if (description.length > 2000) {
    errors.description = "Description must be at most 2000 characters"
  }

  let creditUnits = 3
  if (body.creditUnits !== undefined && body.creditUnits !== null && body.creditUnits !== "") {
    creditUnits = Number(body.creditUnits)
    if (!Number.isInteger(creditUnits) || creditUnits < 1 || creditUnits > 12) {
      errors.creditUnits = "Credit units must be a whole number between 1 and 12"
    }
  }

  let semester = "First"
  if (typeof body.semester === "string" && body.semester.trim() !== "") {
    const match = SEMESTERS.find(
      (value) => value.toLowerCase() === body.semester.trim().toLowerCase()
    )
    if (!match) {
      errors.semester = `Semester must be one of: ${SEMESTERS.join(", ")}`
    } else {
      semester = match
    }
  }

  let academicSession = typeof body.academicSession === "string" ? body.academicSession.trim() : ""
  if (academicSession && !SESSION_PATTERN.test(academicSession)) {
    errors.academicSession = "Academic session must look like 2024/2025"
  }

  let venue = typeof body.venue === "string" ? body.venue.trim() : ""
  if (venue.length > 120) {
    errors.venue = "Venue must be at most 120 characters"
  }

  let enrollmentStatus = "Open"
  if (typeof body.enrollmentStatus === "string" && body.enrollmentStatus.trim() !== "") {
    const match = ENROLLMENT_STATUSES.find(
      (value) => value.toLowerCase() === body.enrollmentStatus.trim().toLowerCase()
    )
    if (!match) {
      errors.enrollmentStatus = `Enrollment status must be one of: ${ENROLLMENT_STATUSES.join(", ")}`
    } else {
      enrollmentStatus = match
    }
  }

  const lecturer = {
    id: typeof body.lecturer?.id === "string" ? body.lecturer.id.trim() : "",
    name: typeof body.lecturer?.name === "string" ? body.lecturer.name.trim() : "",
    email: typeof body.lecturer?.email === "string" ? body.lecturer.email.trim() : "",
  }

  const schedule = []
  if (Array.isArray(body.schedule)) {
    for (const [index, slot] of body.schedule.entries()) {
      if (!slot || (slot.day === "" && slot.startTime === "" && slot.endTime === "")) continue
      const day =
        typeof slot.day === "string"
          ? SCHEDULE_DAYS.find((value) => value.toLowerCase() === slot.day.trim().toLowerCase())
          : undefined
      const startTime = typeof slot.startTime === "string" ? slot.startTime.trim() : ""
      const endTime = typeof slot.endTime === "string" ? slot.endTime.trim() : ""

      if (!day) {
        errors.schedule = `Slot ${index + 1}: invalid day`
      } else if (!TIME_24H.test(startTime)) {
        errors.schedule = `Slot ${index + 1}: start time must use 24h format HH:MM`
      } else if (!TIME_24H.test(endTime)) {
        errors.schedule = `Slot ${index + 1}: end time must use 24h format HH:MM`
      } else if (startTime >= endTime) {
        errors.schedule = `Slot ${index + 1}: end time must be after start time`
      } else {
        schedule.push({ day, startTime, endTime })
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { value: null, errors }
  }

  const value = {
    code,
    title,
    description,
    creditUnits,
    semester,
    academicSession,
    venue,
    enrollmentStatus,
    lecturer,
    schedule,
  }

  return { value, errors: null }
}

/** Resolves a student reference supplied as `{ studentId }` or `{ email }`. */
export const parseStudentRef = (body = {}) => {
  const raw = body?.studentId ?? body?.email ?? ""
  if (typeof raw !== "string" || raw.trim() === "") {
    return { error: "A student id or email is required" }
  }
  return { studentId: raw.trim() }
}