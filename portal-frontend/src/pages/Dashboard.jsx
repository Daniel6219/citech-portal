import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import { getDashboard, getToken } from "../utils/api"
import "./Dashboard.css"

const FALLBACK_DATA = {
  student: {
    name: "Daniel Adesola",
    email: "student@citech.com",
    program: "Full Stack Development",
    studentId: "CT-2024-0847",
    semester: "Semester 2 · 2025/2026",
    avatar: "DA",
  },
  stats: {
    courses: 5,
    assignments: 3,
    attendance: "92%",
  },
  recentAssignments: [
    {
      id: 1,
      title: "React Dashboard UI",
      course: "Frontend Development",
      dueDate: "Mon, Aug 25",
      status: "pending",
      priority: "high",
    },
    {
      id: 2,
      title: "Node.js REST API",
      course: "Backend Development",
      dueDate: "Wed, Aug 27",
      status: "in-progress",
      priority: "medium",
    },
    {
      id: 3,
      title: "Database Schema Design",
      course: "Database Systems",
      dueDate: "Fri, Aug 29",
      status: "pending",
      priority: "low",
    },
    {
      id: 4,
      title: "UI/UX Wireframes",
      course: "Design Fundamentals",
      dueDate: "Tue, Sep 2",
      status: "submitted",
      priority: "medium",
    },
  ],
  upcomingClasses: [
    {
      id: 1,
      subject: "React Advanced Patterns",
      instructor: "Dr. Sarah Okonkwo",
      time: "09:00 AM",
      room: "Lab 3A",
      type: "lecture",
    },
    {
      id: 2,
      subject: "Node.js Microservices",
      instructor: "Prof. James Adeyemi",
      time: "11:30 AM",
      room: "Room 204",
      type: "lab",
    },
    {
      id: 3,
      subject: "Agile Project Management",
      instructor: "Ms. Chioma Eze",
      time: "02:00 PM",
      room: "Online · Zoom",
      type: "seminar",
    },
  ],
  notifications: [
    {
      id: 1,
      message: "New assignment posted in Frontend Development",
      time: "2 hours ago",
      type: "assignment",
      unread: true,
    },
    {
      id: 2,
      message: "Your submission for UI/UX Wireframes was graded",
      time: "5 hours ago",
      type: "grade",
      unread: true,
    },
    {
      id: 3,
      message: "Class schedule updated for Database Systems",
      time: "Yesterday",
      type: "schedule",
      unread: false,
    },
    {
      id: 4,
      message: "Welcome to Semester 2! Check your course materials",
      time: "2 days ago",
      type: "announcement",
      unread: false,
    },
  ],
  progress: [
    { course: "Frontend Dev", percent: 78, color: "#6366f1" },
    { course: "Backend Dev", percent: 65, color: "#0ea5e9" },
    { course: "Database", percent: 82, color: "#10b981" },
    { course: "Design", percent: 54, color: "#f59e0b" },
    { course: "DevOps", percent: 41, color: "#ec4899" },
  ],
}

function ProgressChart({ data }) {
  const size = 160
  const stroke = 14
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const average = Math.round(
    data.reduce((sum, item) => sum + item.percent, 0) / data.length
  )

  return (
    <div className="progress-chart">
      <div className="progress-chart__ring">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            className="progress-chart__track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
          />
          <circle
            className="progress-chart__fill"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (average / 100) * circumference}
          />
        </svg>
        <div className="progress-chart__center">
          <span className="progress-chart__value">{average}%</span>
          <span className="progress-chart__label">Overall</span>
        </div>
      </div>

      <div className="progress-chart__bars">
        {data.map((item) => (
          <div key={item.course} className="progress-bar-item">
            <div className="progress-bar-item__header">
              <span>{item.course}</span>
              <span>{item.percent}%</span>
            </div>
            <div className="progress-bar-item__track">
              <div
                className="progress-bar-item__fill"
                style={{ width: `${item.percent}%`, background: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState(FALLBACK_DATA)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }

    getDashboard()
      .then((data) => setDashboardData(data))
      .catch(() => setDashboardData(FALLBACK_DATA))
      .finally(() => setLoading(false))
  }, [navigate])

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 17) return "Good afternoon"
    return "Good evening"
  }

  const unreadCount = dashboardData.notifications.filter((n) => n.unread).length

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "dashboard-layout--sidebar-open" : ""}`}>
      <div
        className="dashboard-overlay"
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className="dashboard-sidebar">
        <Sidebar />
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header__left">
            <button
              type="button"
              className="dashboard-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <span />
              <span />
              <span />
            </button>
            <div>
              <p className="dashboard-header__greeting">
                {greeting()}, {dashboardData.student.name.split(" ")[0]}
              </p>
              <h1 className="dashboard-header__title">Dashboard</h1>
            </div>
          </div>
          <div className="dashboard-header__right">
            <span className="dashboard-header__date">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </header>

        {loading ? (
          <div className="dashboard-loading">
            <div className="dashboard-loading__spinner" />
            <p>Loading your dashboard...</p>
          </div>
        ) : (
          <div className="dashboard-grid">
            <section className="dashboard-card student-card">
              <div className="student-card__avatar">{dashboardData.student.avatar}</div>
              <div className="student-card__info">
                <h2>{dashboardData.student.name}</h2>
                <p className="student-card__email">{dashboardData.student.email}</p>
                <p className="student-card__program">{dashboardData.student.program}</p>
                <div className="student-card__meta">
                  <span>{dashboardData.student.studentId}</span>
                  <span>{dashboardData.student.semester}</span>
                </div>
              </div>
              <Link to="/profile" className="student-card__link">
                View Profile →
              </Link>
            </section>

            <section className="dashboard-stats">
              <div className="stat-card stat-card--courses">
                <div className="stat-card__icon">📚</div>
                <div>
                  <p className="stat-card__value">{dashboardData.stats.courses}</p>
                  <p className="stat-card__label">Active Courses</p>
                </div>
              </div>
              <div className="stat-card stat-card--assignments">
                <div className="stat-card__icon">📝</div>
                <div>
                  <p className="stat-card__value">{dashboardData.stats.assignments}</p>
                  <p className="stat-card__label">Pending Tasks</p>
                </div>
              </div>
              <div className="stat-card stat-card--attendance">
                <div className="stat-card__icon">✅</div>
                <div>
                  <p className="stat-card__value">{dashboardData.stats.attendance}</p>
                  <p className="stat-card__label">Attendance</p>
                </div>
              </div>
            </section>

            <section className="dashboard-card assignments-section">
              <div className="section-header">
                <h2>Recent Assignments</h2>
                <Link to="/assignments" className="section-header__link">
                  View all
                </Link>
              </div>
              <ul className="assignments-list">
                {dashboardData.recentAssignments.map((item) => (
                  <li key={item.id} className="assignment-item">
                    <div className="assignment-item__main">
                      <h3>{item.title}</h3>
                      <p>{item.course}</p>
                    </div>
                    <div className="assignment-item__meta">
                      <span className={`badge badge--${item.status}`}>
                        {item.status.replace("-", " ")}
                      </span>
                      <span className="assignment-item__due">{item.dueDate}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="dashboard-card classes-section">
              <div className="section-header">
                <h2>Upcoming Classes</h2>
                <span className="section-header__badge">Today</span>
              </div>
              <ul className="classes-list">
                {dashboardData.upcomingClasses.map((item) => (
                  <li key={item.id} className="class-item">
                    <div className="class-item__time">{item.time}</div>
                    <div className="class-item__details">
                      <h3>{item.subject}</h3>
                      <p>{item.instructor}</p>
                      <span className="class-item__room">{item.room}</span>
                    </div>
                    <span className={`class-item__type class-item__type--${item.type}`}>
                      {item.type}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="dashboard-card notifications-section">
              <div className="section-header">
                <h2>
                  Notifications
                  {unreadCount > 0 && (
                    <span className="notifications-count">{unreadCount}</span>
                  )}
                </h2>
              </div>
              <ul className="notifications-list">
                {dashboardData.notifications.map((item) => (
                  <li
                    key={item.id}
                    className={`notification-item ${item.unread ? "notification-item--unread" : ""}`}
                  >
                    <div className={`notification-item__icon notification-item__icon--${item.type}`}>
                      {item.type === "assignment" && "📋"}
                      {item.type === "grade" && "⭐"}
                      {item.type === "schedule" && "📅"}
                      {item.type === "announcement" && "📢"}
                    </div>
                    <div className="notification-item__content">
                      <p>{item.message}</p>
                      <span>{item.time}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="dashboard-card progress-section">
              <div className="section-header">
                <h2>Course Progress</h2>
                <Link to="/courses" className="section-header__link">
                  My courses
                </Link>
              </div>
              <ProgressChart data={dashboardData.progress} />
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
