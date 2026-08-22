import { getUser } from "./api.js"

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

export const currentUser = () => getUser()

export const hasRole = (user, ...roles) => Boolean(user && roles.includes(user.role))

export const canCreateCourses = (user) => hasRole(user, "admin", "lecturer")

export const canManageCourses = (user) => hasRole(user, "admin", "lecturer")

export const canDeleteCourses = (user) => hasRole(user, "admin")

export const canManageStudents = (user) => hasRole(user, "admin")

export const emptyCourseForm = () => ({
  code: "",
  title: "",
  description: "",
  creditUnits: "3",
  semester: "First",
  academicSession: "",
  lecturerName: "",
  lecturerEmail: "",
  venue: "",
  enrollmentStatus: "Open",
  schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
})

/** Maps a serialized course (from the API) into the CourseForm field shape. */
export const courseToForm = (course) => ({
  code: course?.code || "",
  title: course?.title || course?.name || "",
  description: course?.description || "",
  creditUnits: String(course?.creditUnits ?? 3),
  semester: course?.semester || "First",
  academicSession: course?.academicSession || "",
  lecturerName: course?.lecturer?.name || course?.instructor || "",
  lecturerEmail: course?.lecturer?.email || "",
  venue: course?.venue || "",
  enrollmentStatus: course?.enrollmentStatus || "Open",
  schedule:
    course?.schedule?.length > 0
      ? course.schedule.map((slot) => ({
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
        }))
      : [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
})

/**
 * Client-side validation shared by the CourseForm.
 * Returns an object of field -> error message (empty object = valid).
 */
export const validateCourseForm = (values) => {
  const errors = {}

  if (!values.code || !values.code.trim()) {
    errors.code = "Course code is required"
  } else if (!/^[A-Z0-9][A-Z0-9 -]{1,19}$/i.test(values.code.trim())) {
    errors.code = "Code must be 2-20 characters using letters, numbers, spaces or dashes"
  }

  const title = values.title?.trim() || ""
  if (!title) {
    errors.title = "Course title is required"
  } else if (title.length < 3 || title.length > 120) {
    errors.title = "Title must be between 3 and 120 characters"
  }

  const creditUnits = Number(values.creditUnits)
  if (!Number.isInteger(creditUnits) || creditUnits < 1 || creditUnits > 12) {
    errors.creditUnits = "Credit units must be a whole number between 1 and 12"
  }

  if (values.semester && !SEMESTERS.includes(values.semester)) {
    errors.semester = "Choose a valid semester"
  }

  if (
    values.academicSession &&
    !/^\d{4}\/\d{4}$/.test(values.academicSession.trim())
  ) {
    errors.academicSession = "Academic session must look like 2024/2025"
  }

  if (values.enrollmentStatus && !ENROLLMENT_STATUSES.includes(values.enrollmentStatus)) {
    errors.enrollmentStatus = "Choose a valid enrollment status"
  }

  const schedule = values.schedule || []
  schedule.forEach((slot, index) => {
    if (!SCHEDULE_DAYS.includes(slot.day)) {
      errors.schedule = `Slot ${index + 1}: choose a valid day`
    } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.startTime || "")) {
      errors.schedule = `Slot ${index + 1}: start time must use 24h format HH:MM`
    } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.endTime || "")) {
      errors.schedule = `Slot ${index + 1}: end time must use 24h format HH:MM`
    } else if (slot.startTime >= slot.endTime) {
      errors.schedule = `Slot ${index + 1}: end time must be after start time`
    }
  })

  return errors
}

/** Converts validated form values into the API payload shape. */
export const courseFormToPayload = (values) => ({
  code: values.code.trim().toUpperCase(),
  title: values.title.trim(),
  description: values.description?.trim() || "",
  creditUnits: Number(values.creditUnits),
  semester: values.semester,
  academicSession: values.academicSession?.trim() || "",
  venue: values.venue?.trim() || "",
  enrollmentStatus: values.enrollmentStatus,
  lecturer: {
    name: values.lecturerName?.trim() || "",
    email: values.lecturerEmail?.trim() || "",
  },
  schedule: (values.schedule || []).map((slot) => ({
    day: slot.day,
    startTime: slot.startTime,
    endTime: slot.endTime,
  })),
})

/** Debounces a value callback for search inputs. */
export const makeDebouncer = (delay = 300) => {
  let timer = null
  return (callback) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(callback, delay)
  }
}