import Course from "../models/Course.js"
import User from "../models/User.js"
import {
  demoMode,
  DEMO_COURSES,
  DEMO_USERS,
  getDemoUser,
} from "../utils/demo.js"
import {
  parseListQuery,
  normalizeCourseInput,
  parseStudentRef,
  isValidId,
  escapeRegex,
} from "../utils/validators.js"
import { serializeCourse, serializeStudent } from "../utils/serializers.js"

const userId = (ref) => {
  if (!ref) return ""
  return String(ref.id ?? ref._id ?? ref).trim()
}

const isMongoIdLike = (value) => /^[a-f\d]{24}$/i.test(String(value))

const canViewCourse = (user, course) => {
  if (user.role === "admin") return true
  if (user.role === "lecturer") {
    return userId(user) === userId(course.lecturer?.id || course.lecturer?.user)
  }
  return (course.enrolledStudents || []).some((student) => userId(student) === userId(user))
}

const canManageCourse = (user, course) => {
  if (user.role === "admin") return true
  if (user.role === "lecturer") {
    return userId(user) === userId(course.lecturer?.id || course.lecturer?.user)
  }
  return false
}

/* ---------------- Demo-mode helpers (in-memory store) ---------------- */

const applyRoleScopeDemo = (user, courses) => {
  if (user.role === "admin") return courses
  if (user.role === "lecturer") {
    return courses.filter((course) => userId(course.lecturer?.id) === userId(user))
  }
  return courses.filter((course) =>
    (course.enrolledStudents || []).some((student) => userId(student) === userId(user))
  )
}

const applySearchDemo = (courses, search) => {
  const query = search.trim().toLowerCase()
  if (!query) return courses
  return courses.filter((course) => {
    const haystack = [
      course.code,
      course.title,
      course.name,
      course.shortName,
      course.instructor,
      course.lecturer?.name,
      course.lecturer?.email,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
    return haystack.includes(query)
  })
}

const applySemesterDemo = (courses, semester) => {
  if (!semester) return courses
  return courses.filter(
    (course) => String(course.semester || "").toLowerCase() === semester.toLowerCase()
  )
}

const paginate = (courses, page, limit) => {
  const total = courses.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit
  return {
    items: courses.slice(start, start + limit),
    pagination: { page: safePage, limit, total, totalPages },
  }
}

const findDemoCourse = (courseId) => DEMO_COURSES.find((course) => course.id === courseId)

/* ---------------- GET /api/courses ---------------- */

export const getCourses = async (req, res) => {
  console.log("GET /api/courses HIT")
  try {
    const parsed = parseListQuery(req.query)
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error.message })
    }
    const { search, semester, page, limit } = parsed

    if (demoMode()) {
      console.log("COURSES: serving demo data")
      const user = getDemoUser()
      let courses = applyRoleScopeDemo(user, DEMO_COURSES)
      courses = applySearchDemo(courses, search)
      courses = applySemesterDemo(courses, semester)
      const { items, pagination } = paginate(courses, page, limit)
      return res.json({ courses: items.map(serializeCourse), pagination })
    }

    const filter = { isActive: true }
    if (req.user.role === "student") {
      filter.enrolledStudents = { $elemMatch: { user: req.user._id } }
    } else if (req.user.role === "lecturer") {
      filter["lecturer.user"] = req.user._id
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i")
      filter.$or = [
        { code: regex },
        { title: regex },
        { name: regex },
        { "lecturer.name": regex },
      ]
    }
    if (semester) filter.semester = semester

    const total = await Course.countDocuments(filter)
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const items = await Course.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)

    res.json({
      courses: items.map(serializeCourse),
      pagination: { page, limit, total, totalPages },
    })
  } catch (error) {
    console.log("GET /api/courses ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}

/* --------- GET /api/courses/:id --------- */

export const getCourseById = async (req, res) => {
  console.log("GET /api/courses/:id HIT, id:", req.params.id)
  try {
    const courseId = req.params.id
    if (!isValidId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" })
    }

    if (demoMode()) {
      const course = findDemoCourse(courseId)
      if (!course) return res.status(404).json({ message: "Course not found" })
      if (!canViewCourse(getDemoUser(), course)) {
        return res.status(403).json({ message: "You do not have access to this course" })
      }
      return res.json(serializeCourse(course))
    }

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    if (!canViewCourse(req.user, course)) {
      return res.status(403).json({ message: "You do not have access to this course" })
    }

    res.json(serializeCourse(course))
  } catch (error) {
    console.log("GET /api/courses/:id ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}

/* --------- POST /api/courses --------- */

export const createCourse = async (req, res) => {
  console.log("POST /api/courses HIT")
  console.log(req.body)
  try {
    const { value, errors } = normalizeCourseInput(req.body)
    if (errors) {
      return res.status(400).json({ message: "Validation failed", errors })
    }

    if (demoMode()) {
      const user = getDemoUser()
      const duplicated = DEMO_COURSES.some((course) => course.code === value.code)
      if (duplicated) {
        return res.status(409).json({ message: `Course code "${value.code}" already exists` })
      }
      const now = new Date().toISOString()
      const course = {
        id: `demo-course-${Date.now()}`,
        ...value,
        name: value.title,
        shortName: value.code,
        instructor: value.lecturer.name || (user.role === "lecturer" ? user.name : ""),
        progress: 0,
        color: "#6366f1",
        enrolledStudents: [],
        createdAt: now,
        updatedAt: now,
      }
      if (user.role === "lecturer") {
        course.lecturer = { id: user.id, name: user.name, email: user.email }
      }
      DEMO_COURSES.unshift(course)
      console.log("POST /api/courses created:", course.id)
      return res.status(201).json(serializeCourse(course))
    }

    const existing = await Course.findOne({ code: value.code })
    if (existing) {
      return res.status(409).json({ message: `Course code "${value.code}" already exists` })
    }

    const isLecturerCreator = req.user.role === "lecturer"
    const course = await Course.create({
      ...value,
      name: value.title,
      shortName: value.code,
      instructor: value.lecturer.name || (isLecturerCreator ? req.user.name : ""),
      user: req.user._id,
      lecturer: {
        user: isLecturerCreator ? req.user._id : undefined,
        id: isLecturerCreator ? "" : value.lecturer.id,
        name: value.lecturer.name || (isLecturerCreator ? req.user.name : ""),
        email: value.lecturer.email || (isLecturerCreator ? req.user.email : ""),
      },
      progress: 0,
      enrolledStudents: [],
    })

    res.status(201).json(serializeCourse(course))
  } catch (error) {
    console.log("POST /api/courses ERROR:", error.message)
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Course code already exists" })
    }
    res.status(500).json({ message: error.message })
  }
}
/* --------- PUT /api/courses/:id --------- */

export const updateCourse = async (req, res) => {
  console.log("PUT /api/courses/:id HIT, id:", req.params.id)
  console.log(req.body)
  try {
    const courseId = req.params.id
    if (!isValidId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" })
    }

    const { value, errors } = normalizeCourseInput(req.body)
    if (errors) {
      return res.status(400).json({ message: "Validation failed", errors })
    }

    if (demoMode()) {
      const course = findDemoCourse(courseId)
      if (!course) return res.status(404).json({ message: "Course not found" })
      if (!canManageCourse(getDemoUser(), course)) {
        return res.status(403).json({ message: "You can only update courses assigned to you" })
      }
      const duplicated = DEMO_COURSES.some(
        (candidate) => candidate.id !== courseId && candidate.code === value.code
      )
      if (duplicated) {
        return res.status(409).json({ message: `Course code "${value.code}" already exists` })
      }

      Object.assign(course, value, { name: value.title, shortName: value.code })
      course.updatedAt = new Date().toISOString()
      console.log("  updated course:", course.id)
      return res.json(serializeCourse(course))
    }

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    if (!canManageCourse(req.user, course)) {
      return res.status(403).json({ message: "You can only update courses assigned to you" })
    }

    const duplicated = await Course.findOne({ code: value.code, _id: { $ne: course._id } })
    if (duplicated) {
      return res.status(409).json({ message: `Course code "${value.code}" already exists` })
    }

    Object.assign(course, value, { name: value.title, shortName: value.code })
    await course.save()
    res.json(serializeCourse(course))
  } catch (error) {
    console.log("PUT /api/courses/:id ERROR:", error.message)
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Course code already exists" })
    }
    res.status(500).json({ message: error.message })
  }
}

/* --------- DELETE /api/courses/:id --------- */

export const deleteCourse = async (req, res) => {
  console.log("DELETE /api/courses/:id HIT, id:", req.params.id)
  try {
    const courseId = req.params.id
    if (!isValidId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" })
    }

    if (demoMode()) {
      const index = DEMO_COURSES.findIndex((course) => course.id === courseId)
      if (index === -1) return res.status(404).json({ message: "Course not found" })
      const [removed] = DEMO_COURSES.splice(index, 1)
      console.log("  deleted course:", removed.id)
      return res.json({ message: "Course deleted", id: removed.id })
    }

    const course = await Course.findByIdAndDelete(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    res.json({ message: "Course deleted", id: course._id })
  } catch (error) {
    console.log("DELETE /api/courses/:id ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}
/* --------- GET /api/courses/:id/students --------- */

export const getCourseStudents = async (req, res) => {
  console.log("GET /api/courses/:id/students HIT, id:", req.params.id)
  try {
    const courseId = req.params.id
    if (!isValidId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" })
    }

    if (demoMode()) {
      const course = findDemoCourse(courseId)
      if (!course) return res.status(404).json({ message: "Course not found" })
      if (!canViewCourse(getDemoUser(), course)) {
        return res.status(403).json({ message: "You do not have access to this course" })
      }
      return res.json({
        courseId,
        course: { id: course.id, code: course.code, title: course.title },
        students: (course.enrolledStudents || []).map(serializeStudent),
      })
    }

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    if (!canViewCourse(req.user, course)) {
      return res.status(403).json({ message: "You do not have access to this course" })
    }
    res.json({
      courseId,
      course: { id: course._id, code: course.code, title: course.title },
      students: (course.enrolledStudents || []).map(serializeStudent),
    })
  } catch (error) {
    console.log("GET /api/courses/:id/students ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}

/* --------- POST /api/courses/:id/students --------- */

export const addCourseStudent = async (req, res) => {
  console.log("POST /api/courses/:id/students HIT, id:", req.params.id)
  console.log(req.body)
  try {
    const courseId = req.params.id
    if (!isValidId(courseId)) {
      return res.status(400).json({ message: "Invalid course id" })
    }
    const { studentId, error } = parseStudentRef(req.body)
    if (error) return res.status(400).json({ message: error })

    if (demoMode()) {
      const course = findDemoCourse(courseId)
      if (!course) return res.status(404).json({ message: "Course not found" })
      if (!canManageCourse(getDemoUser(), course)) {
        return res.status(403).json({ message: "Only administrators can enroll students" })
      }
      const student = DEMO_USERS.find(
        (user) =>
          user.role === "student" &&
          (user.email.toLowerCase() === studentId.toLowerCase() || user.id === studentId)
      )
      if (!student) {
        return res.status(404).json({
          message:
            "Student not found. Demo students: student@citech.com, aisha@citech.edu, tunde@citech.edu, chioma@citech.edu",
        })
      }
      const alreadyEnrolled = course.enrolledStudents.some(
        (enrolled) => userId(enrolled) === student.id
      )
      if (alreadyEnrolled) {
        return res.status(409).json({ message: "Student is already enrolled in this course" })
      }
      course.enrolledStudents.push({ id: student.id, name: student.name, email: student.email })
      course.updatedAt = new Date().toISOString()
      return res.status(201).json(serializeCourse(course))
    }

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    if (!canManageCourse(req.user, course)) {
      return res.status(403).json({ message: "Only administrators can enroll students" })
    }

    const student = await User.findOne({
      $or: [
        { _id: isMongoIdLike(studentId) ? studentId : undefined },
        { email: studentId.toLowerCase() },
      ],
      role: "student",
    }).select("_id name email")
    if (!student) return res.status(404).json({ message: "Student not found" })

    const alreadyEnrolled = course.enrolledStudents.some(
      (entry) => String(entry.user) === String(student._id)
    )
    if (alreadyEnrolled) {
      return res.status(409).json({ message: "Student is already enrolled in this course" })
    }

    course.enrolledStudents.push({
      user: student._id,
      id: String(student._id),
      name: student.name,
      email: student.email,
    })
    await course.save()
    res.status(201).json(serializeCourse(course))
  } catch (error) {
    console.log("POST /api/courses/:id/students ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}
/* --------- DELETE /api/courses/:id/students/:studentId --------- */

export const removeCourseStudent = async (req, res) => {
  console.log("DELETE /api/courses/:id/students/:studentId HIT")
  try {
    const { id: courseId, studentId } = req.params
    if (!isValidId(courseId) || !isValidId(studentId)) {
      return res.status(400).json({ message: "Invalid course or student id" })
    }

    if (demoMode()) {
      const course = findDemoCourse(courseId)
      if (!course) return res.status(404).json({ message: "Course not found" })
      if (!canManageCourse(getDemoUser(), course)) {
        return res.status(403).json({ message: "Only administrators can remove students" })
      }
      const before = course.enrolledStudents.length
      course.enrolledStudents = (course.enrolledStudents || []).filter(
        (entry) => userId(entry) !== studentId
      )
      if (course.enrolledStudents.length === before) {
        return res.status(404).json({ message: "Student is not enrolled in this course" })
      }
      course.updatedAt = new Date().toISOString()
      return res.json({ message: "Student removed from course", course: serializeCourse(course) })
    }

    const course = await Course.findById(courseId)
    if (!course) return res.status(404).json({ message: "Course not found" })
    if (!canManageCourse(req.user, course)) {
      return res.status(403).json({ message: "Only administrators can remove students" })
    }
    const before = course.enrolledStudents.length
    course.enrolledStudents = course.enrolledStudents.filter(
      (entry) => String(entry.user) !== studentId
    )
    if (course.enrolledStudents.length === before) {
      return res.status(404).json({ message: "Student is not enrolled in this course" })
    }
    await course.save()
    res.json({ message: "Student removed from course", course: serializeCourse(course) })
  } catch (error) {
    console.log("DELETE /api/courses/:id/students/:studentId ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}