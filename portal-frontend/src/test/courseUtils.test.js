import { describe, it, expect, beforeEach } from "vitest"
import {
  validateCourseForm,
  courseToForm,
  courseFormToPayload,
  emptyCourseForm,
  canCreateCourses,
  canDeleteCourses,
  canManageCourses,
  canManageStudents,
} from "../utils/courseUtils.js"

describe("validateCourseForm", () => {
  let base
  beforeEach(() => {
    base = emptyCourseForm()
  })

  it("accepts a valid complete form", () => {
    const values = {
      ...base,
      code: "CIT 301",
      title: "Web Development",
      description: "A course",
      creditUnits: "3",
      semester: "First",
      academicSession: "2024/2025",
      venue: "Lab 1",
      enrollmentStatus: "Open",
    }
    expect(validateCourseForm(values)).toEqual({})
  })

  it("requires a course code and title", () => {
    const errors = validateCourseForm({ ...base, code: "", title: "" })
    expect(errors.code).toMatch(/required/i)
    expect(errors.title).toMatch(/required/i)
  })

  it("rejects codes with invalid characters", () => {
    const errors = validateCourseForm({ ...base, code: "CIT*301!" })
    expect(errors.code).toBeTruthy()
  })

  it("normalizes a passed-in code to uppercase in the payload", () => {
    const payload = courseFormToPayload({ ...base, code: "cit 301", title: "Web" })
    expect(payload.code).toBe("CIT 301")
  })

  it("rejects invalid credit units", () => {
    const errors = validateCourseForm({ ...base, creditUnits: "0" })
    expect(errors.creditUnits).toBeTruthy()
  })

  it("rejects invalid academic sessions", () => {
    const errors = validateCourseForm({ ...base, academicSession: "2024" })
    expect(errors.academicSession).toBeTruthy()
  })

  it("rejects invalid schedule times", () => {
    const errors = validateCourseForm({
      ...base,
      schedule: [{ day: "Monday", startTime: "10:00", endTime: "09:00" }],
    })
    expect(errors.schedule).toBeTruthy()
  })
})

describe("courseToForm", () => {
  it("maps a serialized course into form values", () => {
    const form = courseToForm({
      id: "c1",
      code: "CIT 301",
      title: "Web Development",
      description: "desc",
      creditUnits: 4,
      semester: "Second",
      academicSession: "2025/2026",
      lecturer: { name: "Prof. A. Musa", email: "a@citech.com" },
      venue: "Room 1",
      enrollmentStatus: "Closed",
      schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
    })
    expect(form.code).toBe("CIT 301")
    expect(form.title).toBe("Web Development")
    expect(form.creditUnits).toBe("4")
    expect(form.lecturerName).toBe("Prof. A. Musa")
    expect(form.schedule[0].day).toBe("Monday")
  })
})

describe("role helpers", () => {
  it("always lets admins create, delete and manage", () => {
    const admin = { role: "admin" }
    expect(canCreateCourses(admin)).toBe(true)
    expect(canDeleteCourses(admin)).toBe(true)
    expect(canManageCourses(admin)).toBe(true)
    expect(canManageStudents(admin)).toBe(true)
  })

  it("lets lecturers create and manage but not delete or enroll students", () => {
    const lecturer = { role: "lecturer" }
    expect(canCreateCourses(lecturer)).toBe(true)
    expect(canManageCourses(lecturer)).toBe(true)
    expect(canDeleteCourses(lecturer)).toBe(false)
    expect(canManageStudents(lecturer)).toBe(false)
  })

  it("blocks students from managing courses", () => {
    const student = { role: "student" }
    expect(canCreateCourses(student)).toBe(false)
    expect(canDeleteCourses(student)).toBe(false)
    expect(canManageCourses(student)).toBe(false)
  })
})