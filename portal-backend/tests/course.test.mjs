import { test, describe, before, after, beforeEach } from "node:test"
import assert from "node:assert/strict"

// Force demo mode before the app is imported.
process.env.DEMO_MODE = "true"

const { default: app } = await import("../app.js")
const { resetDemoData, DEMO_TOKEN } = await import("../utils/demo.js")

let server
let baseUrl

const startServer = () =>
  new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`
      resolve()
    })
  })

const stopServer = () =>
  new Promise((resolve) => {
    server.close(() => resolve())
  })

const request = async (method, path, { token, body } = {}) => {
  const headers = { "Content-Type": "application/json" }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    data = {}
  }
  return { status: response.status, data }
}

const login = async (email) => {
  const { status, data } = await request("POST", "/api/auth/login", {
    body: { email, password: "123456" },
  })
  assert.equal(status, 200, `login failed for ${email}: ${JSON.stringify(data)}`)
  return data.token
}

const ADMIN = "admin@citech.com"
const LECTURER = "lecturer@citech.com"
const STUDENT = "student@citech.com"

const VALID_COURSE = {
  code: "CIT 999",
  title: "Test Course",
  description: "A course used by automated tests.",
  creditUnits: 3,
  semester: "First",
  academicSession: "2025/2026",
  lecturer: { id: "lecturer-1", name: "Prof. A. Musa", email: "lecturer@citech.com" },
  schedule: [{ day: "Monday", startTime: "08:00", endTime: "10:00" }],
  venue: "Test Lab",
  enrollmentStatus: "Open",
}

describe("Courses API", () => {
  before(async () => {
    await startServer()
  })

  after(async () => {
    await stopServer()
  })

  beforeEach(() => {
    resetDemoData()
  })

  test("GET /api/courses requires authentication", async () => {
    const { status, data } = await request("GET", "/api/courses")
    assert.equal(status, 401)
    assert.ok(data.message)
  })

  test("lists all courses for an administrator", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("GET", "/api/courses", { token })
    assert.equal(status, 200)
    assert.ok(Array.isArray(data.courses))
    assert.equal(data.courses.length, 4)
    const first = data.courses[0]
    assert.ok(first.id)
    assert.ok(first.code)
    assert.ok(first.title)
  })

  test("lists only assigned courses for a student", async () => {
    const token = await login(STUDENT)
    const { status, data } = await request("GET", "/api/courses", { token })
    assert.equal(status, 200)
    assert.ok(data.courses.length > 0)
    assert.ok(
      data.courses.every((course) =>
        course.enrolledStudents.some((student) => student.id === "student-1")
      )
    )
  })

  test("lists only assigned courses for a lecturer", async () => {
    const token = await login(LECTURER)
    const { status, data } = await request("GET", "/api/courses", { token })
    assert.equal(status, 200)
    assert.equal(data.courses.length, 2)
    assert.ok(
      data.courses.every(
        (course) =>
          course.lecturer.id === "lecturer-1" || course.lecturer.name === "Prof. A. Musa"
      )
    )
  })

  test("searches courses by code, title, or lecturer", async () => {
    const token = await login(ADMIN)
    const byCode = await request("GET", "/api/courses?search=CIT%20301", { token })
    assert.equal(byCode.data.courses.length, 1)
    assert.equal(byCode.data.courses[0].code, "CIT 301")

    const byTitle = await request("GET", "/api/courses?search=Database", { token })
    assert.equal(byTitle.data.courses.length, 1)
    assert.ok(byTitle.data.courses[0].title.includes("Database"))

    const byLecturer = await request("GET", "/api/courses?search=O.+Obi", { token })
    assert.equal(byLecturer.data.courses.length, 1)
  })

  test("filters courses by semester", async () => {
    const token = await login(ADMIN)
    const first = await request("GET", "/api/courses?semester=First", { token })
    assert.equal(first.status, 200)
    assert.ok(first.data.courses.every((course) => course.semester === "First"))
    assert.equal(first.data.courses.length, 2)

    const second = await request("GET", "/api/courses?semester=second", { token })
    assert.ok(second.data.courses.every((course) => course.semester === "Second"))
  })

  test("rejects an invalid semester value", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("GET", "/api/courses?semester=Third", { token })
    assert.equal(status, 400)
    assert.ok(data.message)
  })

  test("paginates course lists", async () => {
    const token = await login(ADMIN)
    const pageOne = await request("GET", "/api/courses?page=1&limit=2", { token })
    assert.equal(pageOne.data.courses.length, 2)
    assert.equal(pageOne.data.pagination.total, 4)
    assert.equal(pageOne.data.pagination.totalPages, 2)

    const pageTwo = await request("GET", "/api/courses?page=2&limit=2", { token })
    assert.equal(pageTwo.data.courses.length, 2)
    assert.notEqual(pageTwo.data.courses[0].id, pageOne.data.courses[0].id)
  })

  test("GET /api/courses/:id returns a single course", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("GET", "/api/courses/c1", { token })
    assert.equal(status, 200)
    assert.equal(data.id, "c1")
    assert.equal(data.code, "CIT 301")
    assert.ok(data.description)
    assert.ok(Array.isArray(data.schedule))
  })

  test("GET /api/courses/:id returns 404 for missing courses", async () => {
    const token = await login(ADMIN)
    const { status } = await request("GET", "/api/courses/does-not-exist-123", { token })
    assert.equal(status, 404)
  })

  test("GET /api/courses/:id blocks students from other courses", async () => {
    const token = await login(STUDENT)
    // c3 has no enrolled student-1
    const { status } = await request("GET", "/api/courses/c3", { token })
    assert.equal(status, 403)
  })

  test("creates a course as an administrator", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("POST", "/api/courses", { token, body: VALID_COURSE })
    assert.equal(status, 201)
    assert.equal(data.code, "CIT 999")
    assert.equal(data.title, "Test Course")
    assert.equal(data.enrolledStudents.length, 0)
  })

  test("rejects course creation without a token", async () => {
    const { status } = await request("POST", "/api/courses", { body: VALID_COURSE })
    assert.equal(status, 401)
  })

  test("rejects course creation by students", async () => {
    const token = await login(STUDENT)
    const { status } = await request("POST", "/api/courses", { token, body: VALID_COURSE })
    assert.equal(status, 403)
  })

  test("rejects course creation with invalid payloads", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("POST", "/api/courses", {
      token,
      body: { ...VALID_COURSE, code: "", title: "x" },
    })
    assert.equal(status, 400)
    assert.ok(data.errors.code)
    assert.ok(data.errors.title)
  })

  test("prevents duplicate course codes", async () => {
    const token = await login(ADMIN)
    const first = await request("POST", "/api/courses", { token, body: VALID_COURSE })
    assert.equal(first.status, 201)
    const second = await request("POST", "/api/courses", { token, body: VALID_COURSE })
    assert.equal(second.status, 409)
    assert.match(second.data.message, /already exists/i)
  })

  test("lets a lecturer create a course assigned to them", async () => {
    const token = await login(LECTURER)
    const { status, data } = await request("POST", "/api/courses", {
      token,
      body: { ...VALID_COURSE, title: "Lecturer Course", code: "CIT 111" },
    })
    assert.equal(status, 201)
    assert.equal(data.lecturer.id, "lecturer-1")
  })

  test("updates a course as an administrator", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("PUT", "/api/courses/c1", {
      token,
      body: { ...VALID_COURSE, title: "Updated Title", code: "CIT 301" },
    })
    assert.equal(status, 200)
    assert.equal(data.title, "Updated Title")
  })

  test("blocks students from updating courses", async () => {
    const token = await login(STUDENT)
    const { status } = await request("PUT", "/api/courses/c1", { token, body: VALID_COURSE })
    assert.equal(status, 403)
  })

  test("blocks lecturers from updating courses they do not teach", async () => {
    const token = await login(LECTURER)
    // c4 is taught by lecturer-3
    const { status } = await request("PUT", "/api/courses/c4", { token, body: VALID_COURSE })
    assert.equal(status, 403)
  })

  test("lets a lecturer update a course they teach", async () => {
    const token = await login(LECTURER)
    const { status, data } = await request("PUT", "/api/courses/c1", {
      token,
      body: { ...VALID_COURSE, code: "CIT 301", title: "Lecturer Updated" },
    })
    assert.equal(status, 200)
    assert.equal(data.title, "Lecturer Updated")
  })

  test("deletes a course as an administrator", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("DELETE", "/api/courses/c1", { token })
    assert.equal(status, 200)
    assert.equal(data.id, "c1")

    const after = await request("GET", "/api/courses/c1", { token })
    assert.equal(after.status, 404)
  })

  test("rejects deleting courses without admin role", async () => {
    const token = await login(LECTURER)
    const { status } = await request("DELETE", "/api/courses/c1", { token })
    assert.equal(status, 403)
  })

  test("lists enrolled students for a course", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("GET", "/api/courses/c1/students", { token })
    assert.equal(status, 200)
    assert.equal(data.students.length, 2)
    assert.ok(data.students.every((student) => student.name && student.email))
  })

  test("lets an assigned lecturer view enrolled students", async () => {
    const token = await login(LECTURER)
    const c1 = await request("GET", "/api/courses/c1/students", { token })
    assert.equal(c1.status, 200)
    assert.equal(c1.data.students.length, 2)

    const c4 = await request("GET", "/api/courses/c4/students", { token })
    assert.equal(c4.status, 403)
  })

  test("adds a student to a course as an administrator", async () => {
    const token = await login(ADMIN)
    const { status, data } = await request("POST", "/api/courses/c3/students", {
      token,
      body: { studentId: "student-1" },
    })
    assert.equal(status, 201)
    assert.ok(data.enrolledStudents.some((student) => student.id === "student-1"))
  })

  test("rejects adding a student without admin role", async () => {
    const token = await login(LECTURER)
    const { status } = await request("POST", "/api/courses/c1/students", {
      token,
      body: { studentId: "student-1" },
    })
    assert.equal(status, 403)
  })

  test("prevents duplicate student enrollment", async () => {
    const token = await login(ADMIN)
    const { status } = await request("POST", "/api/courses/c1/students", {
      token,
      body: { studentId: "student-1" },
    })
    assert.equal(status, 409)
  })

  test("returns 404 when adding an unknown student", async () => {
    const token = await login(ADMIN)
    const { status } = await request("POST", "/api/courses/c3/students", {
      token,
      body: { studentId: "unknown-student" },
    })
    assert.equal(status, 404)
  })

  test("removes a student from a course", async () => {
    const token = await login(ADMIN)
    const removed = await request("DELETE", "/api/courses/c1/students/student-2", { token })
    assert.equal(removed.status, 200)
    assert.equal(removed.data.course.enrolledStudents.length, 1)
  })

  test("returns 404 when removing a student who is not enrolled", async () => {
    const token = await login(ADMIN)
    const { status } = await request("DELETE", "/api/courses/c1/students/student-4", { token })
    assert.equal(status, 404)
  })

  test("returns clear errors for invalid ids", async () => {
    const token = await login(ADMIN)
    const invalid = await request("GET", "/api/courses/%20%20", { token })
    assert.equal(invalid.status, 400)
  })

  test("demo token is required for protected routes", async () => {
    const { status } = await request("GET", "/api/courses", { token: "wrong-token" })
    assert.equal(status, 401)
    assert.ok(DEMO_TOKEN)
  })
})