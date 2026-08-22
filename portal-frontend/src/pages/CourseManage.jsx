import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import CourseForm from "../components/CourseForm"
import { getCourseById, getToken, clearToken } from "../utils/api"
import { currentUser, canCreateCourses } from "../utils/courseUtils"
import "./Courses.css"

function CourseManage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }
    const user = currentUser()
    if (!user || !canCreateCourses(user)) {
      navigate("/courses")
      return
    }
    if (!isEdit) {
      setLoading(false)
      return
    }

    setError("")
    getCourseById(id)
      .then((data) => setCourse(data))
      .catch((err) => {
        if (err.status === 404) {
          setError("Course not found.")
        } else if (err.status === 401) {
          clearToken()
          navigate("/")
        } else {
          setError(err.message || "Failed to load course")
        }
      })
      .finally(() => setLoading(false))
  }, [id, isEdit, navigate])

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
                {isEdit ? "Edit course" : "Create a new course"}
              </h1>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="dashboard-loading" role="status">
            <div className="dashboard-loading__spinner" />
            <span>Loading course…</span>
          </div>
        ) : error ? (
          <div className="courses-state courses-state--error" role="alert">
            <span className="courses-state__icon">⚠️</span>
            <h2>Oops</h2>
            <p>{error}</p>
            <Link to="/courses" className="citech-btn">
              Back to courses
            </Link>
          </div>
        ) : (
          <div className="course-form-wrap">
            <CourseForm
              mode={isEdit ? "edit" : "create"}
              initialValue={course}
              onSuccess={(created) => navigate(`/courses/${created.id}`)}
            />
          </div>
        )}
      </main>
    </div>
  )
}

export default CourseManage