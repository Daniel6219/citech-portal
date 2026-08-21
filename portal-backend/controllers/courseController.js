import Course from "../models/Course.js"
import { demoMode, DEMO_COURSES } from "../utils/demo.js"

export const getCourses = async (req, res) => {
  console.log("GET /api/courses HIT")
  try {
    if (demoMode()) {
      console.log("COURSES: serving demo data")
      return res.json(DEMO_COURSES)
    }

    const courses = await Course.find({ user: req.user._id, isActive: true }).sort({
      createdAt: 1,
    })

    res.json(
      courses.map((course) => ({
        id: course._id,
        name: course.name,
        shortName: course.shortName,
        instructor: course.instructor,
        progress: course.progress,
        color: course.color,
      }))
    )
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getCourseById = async (req, res) => {
  console.log("GET /api/courses/:id HIT, id:", req.params.id)
  try {
    if (demoMode()) {
      const course = DEMO_COURSES.find((c) => c.id === req.params.id)
      if (!course) {
        return res.status(404).json({ message: "Course not found" })
      }
      return res.json(course)
    }

    const course = await Course.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!course) {
      return res.status(404).json({ message: "Course not found" })
    }

    res.json({
      id: course._id,
      name: course.name,
      shortName: course.shortName,
      instructor: course.instructor,
      progress: course.progress,
      color: course.color,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createCourse = async (req, res) => {
  console.log("POST /api/courses HIT")
  console.log(req.body)
  try {
    if (demoMode()) {
      return res.status(201).json({
        id: `demo-course-${Date.now()}`,
        ...req.body,
        progress: req.body.progress || 0,
        color: req.body.color || "#6366f1",
      })
    }

    const course = await Course.create({
      ...req.body,
      user: req.user._id,
    })

    res.status(201).json(course)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
