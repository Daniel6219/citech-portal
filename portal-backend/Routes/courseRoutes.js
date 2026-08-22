import express from "express"
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseStudents,
  addCourseStudent,
  removeCourseStudent,
} from "../controllers/courseController.js"
import { protect, authorize } from "../middleware/authMiddleware.js"

const router = express.Router()

// Read endpoints — any authenticated user, scoped by role inside the controller.
router.get("/", protect, getCourses)
router.get("/:id", protect, getCourseById)
router.get("/:id/students", protect, authorize("admin", "lecturer"), getCourseStudents)

// Write endpoints — role-guarded.
router.post("/", protect, authorize("admin", "lecturer"), createCourse)
router.put("/:id", protect, authorize("admin", "lecturer"), updateCourse)
router.delete("/:id", protect, authorize("admin"), deleteCourse)
router.post("/:id/students", protect, authorize("admin"), addCourseStudent)
router.delete("/:id/students/:studentId", protect, authorize("admin"), removeCourseStudent)

export default router
