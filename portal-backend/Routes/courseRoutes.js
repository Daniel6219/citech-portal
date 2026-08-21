import express from "express"
import {
  getCourses,
  getCourseById,
  createCourse,
} from "../controllers/courseController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", protect, getCourses)
router.get("/:id", protect, getCourseById)
router.post("/", protect, createCourse)

export default router
