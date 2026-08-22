import { normalizeSchedule } from "./formatters.js"

/**
 * Serializes a course (demo record or Mongoose document) into the public API
 * shape. Legacy fields (`name`, `shortName`, `instructor`, `progress`, `color`)
 * are kept as aliases so the existing Dashboard and older UI still work.
 */
export const serializeCourse = (course) => {
  if (!course) return null

  const schedule = normalizeSchedule(course.schedule)
  const lecturer = course.lecturer
    ? {
        id: course.lecturer.id || course.lecturer.user || "",
        name: course.lecturer.name || "",
        email: course.lecturer.email || "",
      }
    : { id: "", name: "", email: "" }

  const enrolledStudents = Array.isArray(course.enrolledStudents)
    ? course.enrolledStudents.map((student) => ({
        id: student.id || student.user || "",
        name: student.name || "",
        email: student.email || "",
      }))
    : []

  const title = course.title || course.name || ""
  const code = course.code || course.shortName || ""

  return {
    id: course.id || String(course._id || ""),
    code,
    title,
    name: title,
    shortName: course.shortName || code,
    description: course.description || "",
    creditUnits: course.creditUnits ?? 3,
    semester: course.semester || "First",
    academicSession: course.academicSession || "",
    lecturer,
    instructor: lecturer.name || course.instructor || "",
    schedule,
    venue: course.venue || "",
    enrollmentStatus: course.enrollmentStatus || "Open",
    enrolledStudents,
    enrolledStudentsCount: enrolledStudents.length,
    progress: typeof course.progress === "number" ? course.progress : 0,
    color: course.color || "#6366f1",
    createdAt: course.createdAt || null,
    updatedAt: course.updatedAt || null,
  }
}

export const serializeStudent = (student) => ({
  id: student.id || student.user || "",
  name: student.name || "",
  email: student.email || "",
})