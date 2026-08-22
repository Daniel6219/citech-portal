import Course from "../models/Course.js"
import Assignment from "../models/Assignment.js"
import Attendance from "../models/Attendance.js"
import {
  calculateAttendanceRate,
  formatDueDate,
  formatRelativeTime,
  normalizeSchedule,
  formatTime12h,
  dayName,
} from "../utils/formatters.js"
import { demoMode, DEMO_DASHBOARD } from "../utils/demo.js"

export const getDashboard = async (req, res) => {
  console.log("GET /api/dashboard HIT")
  console.log("auth user:", req.user)
  try {
    if (demoMode()) {
      console.log("DASHBOARD: serving demo data")
      return res.json(DEMO_DASHBOARD)
    }

    const userId = req.user._id

    const [courses, assignments, attendanceRecords] = await Promise.all([
      Course.find({ user: userId, isActive: true }).sort({ createdAt: 1 }),
      Assignment.find({ user: userId })
        .populate("course", "name")
        .sort({ dueDate: 1 }),
      Attendance.find({ user: userId }),
    ])

    const pendingAssignments = assignments.filter(
      (assignment) => assignment.status !== "submitted"
    )

    const todayName = dayName(new Date().getDay())
    const upcomingClasses = courses
      .map((course) => {
        const slot = normalizeSchedule(course.schedule)[0] || {}
        const legacy = course.schedule || {}
        return {
          course,
          slot,
          legacy,
        }
      })
      .filter(({ slot }) => slot.day === todayName && (slot.startTime || legacy.time))
      .sort((a, b) =>
        (a.slot.startTime || a.legacy.time).localeCompare(b.slot.startTime || b.legacy.time)
      )
      .map(({ course, slot, legacy }) => ({
        id: course._id,
        subject: course.title || course.name,
        instructor: course.lecturer?.name || course.instructor,
        time: formatTime12h(slot.startTime) || legacy.time,
        room: course.venue || slot.venue || legacy.room || "",
        type: legacy.type || "lecture",
      }))

    const recentAssignments = assignments.slice(0, 4).map((assignment) => ({
      id: assignment._id,
      title: assignment.title,
      course: assignment.course?.name || "",
      dueDate: formatDueDate(assignment.dueDate),
      status: assignment.status,
      priority: assignment.priority,
    }))

    const notifications = (req.user.notifications || [])
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((notification) => ({
        id: notification._id,
        message: notification.message,
        time: formatRelativeTime(notification.createdAt),
        type: notification.type,
        unread: notification.unread,
      }))

    const progress = courses.map((course) => ({
      course: course.shortName,
      percent: course.progress,
      color: course.color,
    }))

    res.json({
      student: {
        name: req.user.name,
        email: req.user.email,
        program: req.user.program,
        studentId: req.user.studentId,
        semester: req.user.semester,
        avatar: req.user.avatar,
      },
      stats: {
        courses: courses.length,
        assignments: pendingAssignments.length,
        attendance: calculateAttendanceRate(attendanceRecords),
      },
      recentAssignments,
      upcomingClasses,
      notifications,
      progress,
    })
  } catch (error) {
    console.log("DASHBOARD ERROR:", error.message)
    res.status(500).json({ message: error.message })
  }
}
