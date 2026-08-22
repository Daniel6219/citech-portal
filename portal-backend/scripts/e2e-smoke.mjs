// E2E smoke test for the Courses module (Demo Mode).
// Starts the app on an ephemeral port and exercises role-scoped flows.
process.env.DEMO_MODE = "true"

const { default: app } = await import("../app.js")
const { resetDemoData } = await import("../utils/demo.js")

const server = app.listen(0, "127.0.0.1", async () => {
  const base = `http://127.0.0.1:${server.address().port}`
  const results = []
  const ok = (name, passed, extra = "") => {
    results.push({ name, passed, extra })
  }

  const req = async (method, path, { token, body } = {}) => {
    const headers = { "Content-Type": "application/json" }
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await res.json().catch(() => ({}))
    return { status: res.status, data }
  }

  try {
    resetDemoData()

    // Student scope
    const studentLogin = await req("POST", "/api/auth/login", {
      body: { email: "student@citech.com", password: "123456" },
    })
    const st = studentLogin.data.token
    const studentCourses = await req("GET", "/api/courses", { token: st })
    ok(
      "student sees only assigned courses",
      studentCourses.status === 200 &&
        studentCourses.data.courses.length === 3 &&
        studentCourses.data.courses.every((c) =>
          c.enrolledStudents.some((s) => s.id === "student-1")
        ),
      `count=${studentCourses.data.courses.length}`
    )
    const studentForbidden = await req("GET", "/api/courses/c3", { token: st })
    ok(
      "student blocked from unassigned course",
      studentForbidden.status === 403,
      `status=${studentForbidden.status}`
    )
    const studentCreate = await req("POST", "/api/courses", {
      token: st,
      body: { code: "CIT 500", title: "Nope" },
    })
    ok("student cannot create courses", studentCreate.status === 403, `status=${studentCreate.status}`)

    // Lecturer scope
    const lecLogin = await req("POST", "/api/auth/login", {
      body: { email: "lecturer@citech.com", password: "123456" },
    })
    const lc = lecLogin.data.token
    const lecturerCourses = await req("GET", "/api/courses", { token: lc })
    ok(
      "lecturer sees only assigned courses",
      lecturerCourses.status === 200 && lecturerCourses.data.courses.length === 2,
      `count=${lecturerCourses.data.courses.length}`
    )
    const lecturerUpdateOwn = await req("PUT", "/api/courses/c1", {
      token: lc,
      body: {
        code: "CIT 301",
        title: "Full Stack Web Development",
        description: "Updated by lecturer",
        creditUnits: 4,
        semester: "First",
        academicSession: "2024/2025",
        lecturer: { id: "lecturer-1", name: "Prof. A. Musa", email: "lecturer@citech.com" },
        schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
        venue: "Computer Lab 1",
        enrollmentStatus: "Open",
      },
    })
    ok("lecturer updates own course", lecturerUpdateOwn && lecturerUpdateOwn.status === 200, `status=${lecturerUpdateOwn.status}`)
    const lecturerOther = await req("PUT", "/api/courses/c4", {
      token: lc,
      body: { code: "CIT 208", title: "DBMS" },
    })
    ok(
      "lecturer blocked updating other course",
      lecturerOther.status === 403,
      `status=${lecturerOther.status}`
    )
    const lecturerDelete = await req("DELETE", "/api/courses/c1", { token: lc })
    ok("lecturer blocked from deleting", lecturerDelete.status === 403, `status=${lecturerDelete.status}`)

    // Admin
    const adminLogin = await req("POST", "/api/auth/login", {
      body: { email: "admin@citech.com", password: "123456" },
    })
    const ad = adminLogin.data.token
    const adminDelete = await req("DELETE", "/api/courses/c2", { token: ad })
    ok("admin deletes a course", adminDelete.status === 200, `status=${adminDelete.status}`)
    const addStudent = await req("POST", "/api/courses/c1/students", {
      token: ad,
      body: { studentId: "student-3" },
    })
    ok(
      "admin enrolls student by id",
      addStudent.status === 201 &&
        addStudent.data.enrolledStudents.some((s) => s.id === "student-3"),
      `status=${addStudent.status}`
    )
    const dupEnroll = await req("POST", "/api/courses/c1/students", {
      token: ad,
      body: { studentId: "student-1" },
    })
    ok(
      "duplicate enrollment rejected",
      dupEnroll.status === 409,
      `status=${dupEnroll.status}`
    )
    const invalidId = await req("GET", "/api/courses/%20%20", { token: ad })
    ok("invalid id returns 400", invalidId.status === 400, `status=${invalidId.status}`)
    const unauthed = await req("GET", "/api/courses")
    ok("no token returns 401", unauthed.status === 401, `status=${unauthed.status}`)

    // Pagination wrapper shape
    const paged = await req("GET", "/api/courses?page=1&limit=2", { token: ad })
    ok(
      "list returns { courses, pagination }",
      paged.data.courses && paged.data.pagination,
      `pagination=${JSON.stringify(paged.data.pagination)}`
    )
  } catch (err) {
    ok("unexpected error", false, err.message)
  }

  let failed = 0
  for (const r of results) {
    if (!r.passed) failed += 1
    console.log(`${r.passed ? "PASS" : "FAIL"}  ${r.name}  ${r.extra}`)
  }
  console.log(`\n${results.length - failed}/${results.length} passed`)

  // Close cleanly: drain keep-alive sockets before stopping on Windows.
  process.exitCode = failed ? 1 : 0
  server.closeAllConnections?.()
  server.close(() => {})
})