import express from "express"
import {
  getAttendance,
  createAttendance,
  getAttendanceStats,
} from "../controllers/attendanceController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", protect, getAttendance)
router.get("/stats", protect, getAttendanceStats)
router.post("/", protect, createAttendance)

export default router
