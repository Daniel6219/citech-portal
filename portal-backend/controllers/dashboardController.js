import Course from "../models/Course.js"
import Assignment from "../models/Assignment.js"
import Attendance from "../models/Attendance.js"
import {
  calculateAttendanceRate,
  formatDueDate,
  formatRelativeTime,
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

    const today = new Date().getDay()
    const upcomingClasses = courses
      .filter((course) => course.schedule?.time && course.schedule.dayOfWeek === today)
      .sort((a, b) => a.schedule.time.localeCompare(b.schedule.time))
      .map((course) => ({
        id: course._id,
        subject: course.name,
        instructor: course.instructor,
        time: course.schedule.time,
        room: course.schedule.room,
        type: course.schedule.type,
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
