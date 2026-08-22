import mongoose from "mongoose"
import dotenv from "dotenv"
import bcrypt from "bcryptjs"
import User from "../models/User.js"
import Course from "../models/Course.js"
import Assignment from "../models/Assignment.js"
import Attendance from "../models/Attendance.js"

dotenv.config()

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000)
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

const addDays = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

const seedDatabase = async () => {
  await mongoose.connect(process.env.MONGO_URI)
  console.log("Connected to MongoDB for seeding...")

  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Assignment.deleteMany({}),
    Attendance.deleteMany({}),
  ])

  const hashedPassword = await bcrypt.hash("password123", 10)
  const today = new Date().getDay()

  const admin = await User.create({
    email: "admin@citech.com",
    password: hashedPassword,
    name: "Portal Administrator",
    role: "admin",
    avatar: "AD",
  })

  const lecturer = await User.create({
    email: "lecturer@citech.com",
    password: hashedPassword,
    name: "Prof. A. Musa",
    role: "lecturer",
    program: "Computer Science",
    avatar: "AM",
  })

  const user = await User.create({
    email: "student@citech.com",
    password: hashedPassword,
    name: "Daniel Adesola",
    role: "student",
    program: "Full Stack Development",
    studentId: "CT-2024-0847",
    semester: "First Semester",
    avatar: "DA",
    notifications: [
      {
        message: "New assignment posted in Frontend Development",
        type: "assignment",
        unread: true,
        createdAt: hoursAgo(2),
      },
      {
        message: "Your submission for UI/UX Wireframes was graded",
        type: "grade",
        unread: true,
        createdAt: hoursAgo(5),
      },
      {
        message: "Class schedule updated for Database Systems",
        type: "schedule",
        unread: false,
        createdAt: daysAgo(1),
      },
      {
        message: "Welcome to Semester 2! Check your course materials",
        type: "announcement",
        unread: false,
        createdAt: daysAgo(2),
      },
    ],
  })

  const courses = await Course.insertMany([
    {
      user: user._id,
      code: "CIT 101",
      title: "Frontend Development",
      name: "Frontend Development",
      shortName: "CIT 101",
      description: "HTML, CSS, JavaScript and modern frontend frameworks.",
      creditUnits: 3,
      semester: "First",
      academicSession: "2024/2025",
      lecturer: { user: lecturer._id, name: lecturer.name, email: lecturer.email },
      instructor: lecturer.name,
      venue: "Lab 3A",
      enrollmentStatus: "Open",
      schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
      enrolledStudents: [
        { user: user._id, id: String(user._id), name: user.name, email: user.email },
      ],
      progress: 78,
      color: "#6366f1",
    },
    {
      user: user._id,
      code: "CIT 102",
      title: "Backend Development",
      name: "Backend Development",
      shortName: "CIT 102",
      description: "Node.js, Express and REST APIs.",
      creditUnits: 3,
      semester: "First",
      academicSession: "2024/2026",
      lecturer: { user: lecturer._id, name: lecturer.name, email: lecturer.email },
      instructor: lecturer.name,
      venue: "Room 204",
      enrollmentStatus: "Open",
      schedule: [{ day: "Tuesday", startTime: "11:30", endTime: "13:30" }],
      enrolledStudents: [
        { user: user._id, id: String(user._id), name: user.name, email: user.email },
      ],
      progress: 65,
      color: "#0ea5e9",
    },
    {
      user: user._id,
      code: "CIT 103",
      title: "Database Systems",
      name: "Database Systems",
      shortName: "CIT 103",
      description: "SQL, MongoDB and data modelling.",
      creditUnits: 4,
      semester: "Second",
      academicSession: "2024/2026",
      lecturer: { user: lecturer._id, name: lecturer.name, email: lecturer.email },
      instructor: lecturer.name,
      venue: "Online · Zoom",
      enrollmentStatus: "Open",
      schedule: [{ day: "Wednesday", startTime: "14:00", endTime: "16:00" }],
      enrolledStudents: [
        { user: user._id, id: String(user._id), name: user.name, email: user.email },
      ],
      progress: 82,
      color: "#10b981",
    },
    {
      user: user._id,
      code: "CIT 104",
      title: "Design Fundamentals",
      name: "Design Fundamentals",
      shortName: "CIT 104",
      description: "UI/UX principles and prototyping.",
      creditUnits: 2,
      semester: "Second",
      academicSession: "2024/2026",
      lecturer: { user: lecturer._id, name: lecturer.name, email: lecturer.email },
      venue: "Design Studio",
      enrollmentStatus: "Closed",
      enrolledStudents: [],
      progress: 54,
      color: "#f59e0b",
    },
    {
      user: user._id,
      code: "CIT 105",
      title: "DevOps Essentials",
      name: "DevOps Essentials",
      shortName: "CIT 105",
      description: "CI/CD, containers and cloud deployment.",
      creditUnits: 3,
      semester: "First",
      academicSession: "2024/2026",
      lecturer: { user: lecturer._id, name: lecturer.name, email: lecturer.email },
      venue: "Computer Lab 2",
      enrollmentStatus: "Open",
      enrolledStudents: [
        { user: user._id, id: String(user._id), name: user.name, email: user.email },
      ],
      progress: 41,
      color: "#ec4899",
    },
  ])

  const courseByName = Object.fromEntries(courses.map((course) => [course.name, course]))

  await Assignment.insertMany([
    {
      user: user._id,
      course: courseByName["Frontend Development"]._id,
      title: "React Dashboard UI",
      dueDate: addDays(5),
      status: "pending",
      priority: "high",
    },
    {
      user: user._id,
      course: courseByName["Backend Development"]._id,
      title: "Node.js REST API",
      dueDate: addDays(7),
      status: "in-progress",
      priority: "medium",
    },
    {
      user: user._id,
      course: courseByName["Database Systems"]._id,
      title: "Database Schema Design",
      dueDate: addDays(9),
      status: "pending",
      priority: "low",
    },
    {
      user: user._id,
      course: courseByName["Design Fundamentals"]._id,
      title: "UI/UX Wireframes",
      dueDate: addDays(13),
      status: "submitted",
      priority: "medium",
    },
  ])

  const attendanceRecords = []
  for (const course of courses) {
    for (let i = 0; i < 10; i += 1) {
      attendanceRecords.push({
        user: user._id,
        course: course._id,
        date: addDays(-i * 2),
        status: i === 3 || i === 7 ? "absent" : "present",
      })
    }
  }

  await Attendance.insertMany(attendanceRecords)

  console.log("Database seeded successfully.")
  console.log("Login credentials:")
  console.log("  Admin: admin@citech.com / password123")
  console.log("  Lecturer: lecturer@citech.com / password123")
  console.log("  Student: student@citech.com / password123")

  await mongoose.disconnect()
}

seedDatabase().catch(async (error) => {
  console.error("Seed failed:", error)
  await mongoose.disconnect()
  process.exit(1)
})
