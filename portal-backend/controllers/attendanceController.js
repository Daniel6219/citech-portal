import Attendance from "../models/Attendance.js"
import { calculateAttendanceRate } from "../utils/formatters.js"
import { demoMode, DEMO_ATTENDANCE } from "../utils/demo.js"

export const getAttendance = async (req, res) => {
  console.log("GET /api/attendance HIT")
  try {
    if (demoMode()) {
      console.log("ATTENDANCE: serving demo data")
      return res.json(DEMO_ATTENDANCE)
    }

    const records = await Attendance.find({ user: req.user._id })
      .populate("course", "name shortName")
      .sort({ date: -1 })

    res.json({
      rate: calculateAttendanceRate(records),
      records: records.map((record) => ({
        id: record._id,
        course: record.course?.name || "",
        date: record.date,
        status: record.status,
      })),
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createAttendance = async (req, res) => {
  console.log("POST /api/attendance HIT")
  console.log(req.body)
  try {
    if (demoMode()) {
      return res.status(201).json({
        id: `demo-attendance-${Date.now()}`,
        ...req.body,
        status: req.body.status || "present",
      })
    }

    const record = await Attendance.create({
      ...req.body,
      user: req.user._id,
    })

    res.status(201).json(record)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getAttendanceStats = async (req, res) => {
  console.log("GET /api/attendance/stats HIT")
  try {
    if (demoMode()) {
      return res.json({ attendance: DEMO_ATTENDANCE.rate })
    }

    const records = await Attendance.find({ user: req.user._id })
    res.json({ attendance: calculateAttendanceRate(records) })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
