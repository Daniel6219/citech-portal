import dotenv from "dotenv"

dotenv.config()

// Reads the flag at REQUEST time so a runtime fallback in server.js also works.
export const demoMode = () => process.env.DEMO_MODE === "true"

export const DEMO_TOKEN = "demo-token"

/**
 * Demo users covering all three roles. All of them receive the same DEMO_TOKEN;
 * the `protect` middleware mounts the currently-active demo user on req.user so
 * role-based behaviour can be exercised without a database.
 */
export const DEMO_USERS = [
  {
    _id: "admin-1",
    id: "admin-1",
    name: "Portal Administrator",
    email: "admin@citech.com",
    password: "123456",
    role: "admin",
    program: "",
    studentId: "",
    semester: "",
    avatar: "AD",
    notifications: [],
  },
  {
    _id: "lecturer-1",
    id: "lecturer-1",
    name: "Prof. A. Musa",
    email: "lecturer@citech.com",
    password: "123456",
    role: "lecturer",
    program: "Computer Science",
    studentId: "",
    semester: "",
    avatar: "AM",
    notifications: [],
  },
  {
    _id: "student-1",
    id: "student-1",
    name: "Daniel Adesola",
    email: "student@citech.com",
    password: "123456",
    role: "student",
    program: "Full Stack Development",
    studentId: "CIT2026001",
    semester: "First Semester",
    avatar: "DA",
    notifications: [],
  },
  {
    _id: "student-2",
    id: "student-2",
    name: "Aisha Ibrahim",
    email: "aisha@citech.edu",
    password: "123456",
    role: "student",
    program: "Data Science",
    avatar: "AI",
    notifications: [],
  },
  {
    _id: "student-3",
    id: "student-3",
    name: "Tunde Bakare",
    email: "tunde@citech.edu",
    password: "123456",
    role: "student",
    program: "Software Engineering",
    avatar: "TB",
    notifications: [],
  },
  {
    _id: "student-4",
    id: "student-4",
    name: "Chioma Eze",
    email: "chioma@citech.edu",
    password: "123456",
    role: "student",
    program: "Cyber Security",
    avatar: "CE",
    notifications: [],
  },
]

// Backward-compatible alias used by the original demo login flow.
export const DEMO_USER = DEMO_USERS[0]

let currentDemoUser = DEMO_USER

export const setDemoUser = (user) => {
  currentDemoUser = user
}

export const getDemoUser = () => currentDemoUser

const createDemoCourses = () => [
  {
    id: "c1",
    code: "CIT 301",
    title: "Full Stack Web Development",
    name: "Full Stack Web Development",
    shortName: "CIT 301",
    description:
      "Build and deploy production-grade web applications end to end with React, Node.js, Express and MongoDB.",
    creditUnits: 4,
    semester: "First",
    academicSession: "2024/2025",
    lecturer: { id: "lecturer-1", name: "Prof. A. Musa", email: "lecturer@citech.com" },
    instructor: "Prof. A. Musa",
    schedule: [
      { day: "Monday", startTime: "09:00", endTime: "11:00" },
      { day: "Wednesday", startTime: "09:00", endTime: "11:00" },
    ],
    venue: "Computer Lab 1",
    enrollmentStatus: "Open",
    enrolledStudents: [
      { id: "student-1", name: "Daniel Adesola", email: "student@citech.com" },
      { id: "student-2", name: "Aisha Ibrahim", email: "aisha@citech.edu" },
    ],
    progress: 35,
    color: "#6366f1",
    createdAt: "2024-01-05T09:00:00.000Z",
    updatedAt: "2024-01-05T09:00:00.000Z",
  },
  {
    id: "c2",
    code: "CIT 205",
    title: "Data Structures & Algorithms",
    name: "Data Structures & Algorithms",
    shortName: "CIT 205",
    description: "Core computer science concepts: arrays, linked lists, trees, graphs and complexity analysis.",
    creditUnits: 3,
    semester: "Second",
    academicSession: "2024/2025",
    lecturer: { id: "lecturer-2", name: "Dr. S. Grace", email: "s.grace@citech.com" },
    instructor: "Dr. S. Grace",
    schedule: [{ day: "Thursday", startTime: "13:00", endTime: "15:00" }],
    venue: "Room 302",
    enrollmentStatus: "Open",
    enrolledStudents: [
      { id: "student-1", name: "Daniel Adesola", email: "student@citech.com" },
      { id: "student-3", name: "Tunde Bakare", email: "tunde@citech.edu" },
    ],
    progress: 22,
    color: "#22c55e",
    createdAt: "2024-01-06T09:00:00.000Z",
    updatedAt: "2024-01-06T09:00:00.000Z",
  },
  {
    id: "c3",
    code: "CIT 310",
    title: "UI/UX Design Principles",
    name: "UI/UX Design Principles",
    shortName: "CIT 310",
    description: "Human-centred design, wireframing, prototyping and usability testing for digital products.",
    creditUnits: 3,
    semester: "First",
    academicSession: "2024/2025",
    lecturer: { id: "lecturer-1", name: "Prof. A. Musa", email: "lecturer@citech.com" },
    instructor: "Prof. A. Musa",
    schedule: [{ day: "Friday", startTime: "10:00", endTime: "12:00" }],
    venue: "Design Studio",
    enrollmentStatus: "Closed",
    enrolledStudents: [
      { id: "student-4", name: "Chioma Eze", email: "chioma@citech.edu" },
      { id: "student-2", name: "Aisha Ibrahim", email: "aisha@citech.edu" },
    ],
    progress: 48,
    color: "#f59e0b",
    createdAt: "2024-01-07T09:00:00.000Z",
    updatedAt: "2024-01-07T09:00:00.000Z",
  },
  {
    id: "c4",
    code: "CIT 208",
    title: "Database Management Systems",
    name: "Database Management Systems",
    shortName: "CIT 208",
    description: "Relational design, SQL and data modelling with MongoDB and Mongoose.",
    creditUnits: 4,
    semester: "Second",
    academicSession: "2024/2025",
    lecturer: { id: "lecturer-3", name: "Prof. O. Obi", email: "o.obi@citech.com" },
    instructor: "Prof. O. Obi",
    schedule: [{ day: "Tuesday", startTime: "15:00", endTime: "17:00" }],
    venue: "Computer Lab 2",
    enrollmentStatus: "Open",
    enrolledStudents: [
      { id: "student-1", name: "Daniel Adesola", email: "student@citech.com" },
      { id: "student-3", name: "Tunde Bakare", email: "tunde@citech.edu" },
    ],
    progress: 70,
    color: "#ef4444",
    createdAt: "2024-01-08T09:00:00.000Z",
    updatedAt: "2024-01-08T09:00:00.000Z",
  },
]

// Mutable in-memory store used by demo mode so the Courses module behaves like a real API.
export const DEMO_COURSES = createDemoCourses()

export const resetDemoData = () => {
  DEMO_COURSES.length = 0
  DEMO_COURSES.push(...createDemoCourses())
}

export const DEMO_ASSIGNMENTS = [
  {
    id: "a1",
    title: "Build a REST API with Express",
    course: "Full Stack Web Development",
    dueDate: "Fri, Sep 12",
    status: "in-progress",
    priority: "high",
  },
  {
    id: "a2",
    title: "Graph Traversal Algorithms",
    course: "Data Structures & Algorithms",
    dueDate: "Mon, Sep 15",
    status: "pending",
    priority: "medium",
  },
  {
    id: "a3",
    title: "Design a High-Converting Landing Page",
    course: "UI/UX Design Principles",
    dueDate: "Wed, Sep 18",
    status: "pending",
    priority: "low",
  },
  {
    id: "a4",
    title: "ER Diagram & Schema Design",
    course: "Database Management Systems",
    dueDate: "Fri, Sep 20",
    status: "pending",
    priority: "medium",
  },
]

export const DEMO_ATTENDANCE = {
  rate: "92%",
  records: [
    { id: "att1", course: "Full Stack Web Development", date: "2026-02-10", status: "present" },
    { id: "att2", course: "Data Structures & Algorithms", date: "2026-02-10", status: "present" },
    { id: "att3", course: "UI/UX Design Principles", date: "2026-02-09", status: "absent" },
    { id: "att4", course: "Database Management Systems", date: "2026-02-09", status: "present" },
  ],
}

export const DEMO_DASHBOARD = {
  student: {
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    program: DEMO_USER.program,
    studentId: DEMO_USER.studentId,
    semester: DEMO_USER.semester,
    avatar: DEMO_USER.avatar,
  },
  stats: {
    courses: DEMO_COURSES.length,
    assignments: 3,
    attendance: DEMO_ATTENDANCE.rate,
  },
  recentAssignments: DEMO_ASSIGNMENTS,
  upcomingClasses: [
    {
      id: "c1",
      subject: "Full Stack Web Development",
      instructor: "Prof. A. Musa",
      time: "09:00 AM",
      room: "Computer Lab 1",
      type: "lab",
    },
    {
      id: "c2",
      subject: "Data Structures & Algorithms",
      instructor: "Dr. S. Grace",
      time: "01:00 PM",
      room: "Room 302",
      type: "lecture",
    },
  ],
  notifications: [
    {
      id: "n1",
      message: "Assignment 'Build a REST API with Express' is due soon",
      time: "2 minutes ago",
      type: "assignment",
      unread: true,
    },
    {
      id: "n2",
      message: "Your grade for DBMS quiz has been published",
      time: "1 hour ago",
      type: "grade",
      unread: false,
    },
  ],
  progress: DEMO_COURSES.map((c) => ({
    course: c.shortName,
    percent: c.progress,
    color: c.color,
  })),
}