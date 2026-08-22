import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import CourseDetailCard from "../components/CourseDetails"
import { getCourseById, getToken, clearToken } from "../utils/api"
import "./CourseDetails.css"

function CourseDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }

    setLoading(true)
    setError("")
    setNotFound(false)
    getCourseById(id)
      .then((data) => setCourse(data))
      .catch((err) => {
        if (err.status === 404) {
          setNotFound(true)
        } else if (err.status === 401) {
          clearToken()
          navigate("/")
        } else {
          setError(err.message || "Failed to load course")
        }
      })
      .finally(() => setLoading(false))
  }, [id, navigate])

  return (
    <div className={`dashboard-layout ${menuOpen ? "dashboard-layout--sidebar-open" : ""}`}>
      <div className="dashboard-overlay" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      <aside className="dashboard-sidebar">
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header__left">
            <button
              type="button"
              className="dashboard-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              <span />
              <span />
              <span />
            </button>
            <div>
              <p className="dashboard-header__greeting">
                <Link to="/courses">← All Courses</Link>
              </p>
              <h1 className="dashboard-header__title">
                {course?.code ? `${course.code} · ${course.title}` : "Course details"}
              </h1>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="dashboard-loading" role="status">
            <div className="dashboard-loading__spinner" />
            <span>Loading course…</span>
          </div>
        ) : notFound ? (
          <div className="courses-state courses-state--empty">
            <span className="courses-state__icon">🔍</span>
            <h2>Course not found</h2>
            <p>The course you are looking for does not exist or is no longer available.</p>
            <Link to="/courses" className="citech-btn">
              Back to courses
            </Link>
          </div>
        ) : error ? (
          <div className="courses-state courses-state--error" role="alert">
            <span className="courses-state__icon">⚠️</span>
            <h2>Couldn't load course</h2>
            <p>{error}</p>
            <button type="button" className="citech-btn" onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        ) : (
          <CourseDetailCard course={course} />
        )}
      </main>
    </div>
  )
}

export default CourseDetails