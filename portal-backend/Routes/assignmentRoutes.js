import express from "express"
import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
} from "../controllers/assignmentController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", protect, getAssignments)
router.get("/:id", protect, getAssignmentById)
router.post("/", protect, createAssignment)
router.patch("/:id", protect, updateAssignment)

export default router
