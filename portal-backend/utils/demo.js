import dotenv from "dotenv"

dotenv.config()

// Reads the flag at REQUEST time so a runtime fallback in server.js also works.
export const demoMode = () => process.env.DEMO_MODE === "true"

export const DEMO_TOKEN = "demo-token"

export const DEMO_USER = {
  _id: "demo-user-id",
  id: "demo-user-id",
  name: "Daniel Adesola",
  email: "admin@citech.com",
  password: "123456",
  program: "Full Stack Development",
  studentId: "CIT2026001",
  semester: "First Semester",
  avatar: "DA",
  notifications: [],
}

export const DEMO_COURSES = [
  {
    id: "c1",
    name: "Full Stack Web Development",
    shortName: "FSWD",
    instructor: "Prof. A. Musa",
    progress: 68,
    color: "#6366f1",
  },
  {
    id: "c2",
    name: "Data Structures & Algorithms",
    shortName: "DSA",
    instructor: "Dr. S. Grace",
    progress: 45,
    color: "#22c55e",
  },
  {
    id: "c3",
    name: "UI/UX Design Principles",
    shortName: "UIUX",
    instructor: "Ms. T. Ade",
    progress: 82,
    color: "#f59e0b",
  },
  {
    id: "c4",
    name: "Database Management Systems",
    shortName: "DBMS",
    instructor: "Prof. O. Obi",
    progress: 30,
    color: "#ef4444",
  },
]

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
      room: "Lab 2",
      type: "lab",
    },
    {
      id: "c2",
      subject: "Data Structures & Algorithms",
      instructor: "Dr. S. Grace",
      time: "11:00 AM",
      room: "Room 105",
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