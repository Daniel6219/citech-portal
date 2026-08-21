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
    User.deleteMany({ email: "student@citech.com" }),
    Course.deleteMany({}),
    Assignment.deleteMany({}),
    Attendance.deleteMany({}),
  ])

  const hashedPassword = await bcrypt.hash("password123", 10)
  const today = new Date().getDay()

  const user = await User.create({
    email: "student@citech.com",
    password: hashedPassword,
    name: "Daniel Adesola",
    program: "Full Stack Development",
    studentId: "CT-2024-0847",
    semester: "Semester 2 · 2025/2026",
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
      name: "Frontend Development",
      shortName: "Frontend Dev",
      instructor: "Dr. Sarah Okonkwo",
      progress: 78,
      color: "#6366f1",
      schedule: { time: "09:00 AM", room: "Lab 3A", type: "lecture", dayOfWeek: today },
    },
    {
      user: user._id,
      name: "Backend Development",
      shortName: "Backend Dev",
      instructor: "Prof. James Adeyemi",
      progress: 65,
      color: "#0ea5e9",
      schedule: { time: "11:30 AM", room: "Room 204", type: "lab", dayOfWeek: today },
    },
    {
      user: user._id,
      name: "Database Systems",
      shortName: "Database",
      instructor: "Ms. Chioma Eze",
      progress: 82,
      color: "#10b981",
      schedule: { time: "02:00 PM", room: "Online · Zoom", type: "seminar", dayOfWeek: today },
    },
    {
      user: user._id,
      name: "Design Fundamentals",
      shortName: "Design",
      instructor: "Mr. Tunde Bakare",
      progress: 54,
      color: "#f59e0b",
    },
    {
      user: user._id,
      name: "DevOps Essentials",
      shortName: "DevOps",
      instructor: "Eng. Ada Nwosu",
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
  console.log("  Email: student@citech.com")
  console.log("  Password: password123")

  await mongoose.disconnect()
}

seedDatabase().catch(async (error) => {
  console.error("Seed failed:", error)
  await mongoose.disconnect()
  process.exit(1)
})
