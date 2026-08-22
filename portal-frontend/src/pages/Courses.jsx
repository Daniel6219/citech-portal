import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import CourseCard from "../components/CourseCard"
import CourseFilters from "../components/CourseFilters"
import { getCourses, getToken, clearToken } from "../utils/api"
import { currentUser } from "../utils/courseUtils"
import "./Courses.css"

function Courses() {
  const navigate = useNavigate()
  const user = currentUser()
  const userName = user?.name || "Student"

  const [courses, setCourses] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [semester, setSemester] = useState("")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setPage(1)
      setDebouncedSearch(search.trim())
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [search])

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      navigate("/")
      return
    }

    setLoading(true)
    setError("")
    getCourses({ search: debouncedSearch, semester, page })
      .then((data) => {
        const list = data.courses || []
        setCourses(list)
        setPagination(
          data.pagination || { page: 1, totalPages: 1, total: list.length }
        )
      })
      .catch((err) => {
        if (err.status === 401) {
          clearToken()
          navigate("/")
        } else {
          setError(err.message || "Failed to load courses")
        }
      })
      .finally(() => setLoading(false))
  }, [debouncedSearch, semester, page, navigate])

  const clearFilters = () => {
    setSearch("")
    setSemester("")
    setPage(1)
    setDebouncedSearch("")
  }

  const goToPage = (nextPage) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "dashboard-layout--sidebar-open" : ""}`}>
      <div className="dashboard-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      <aside className="dashboard-sidebar">
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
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
              <p className="dashboard-header__greeting">Welcome back, {userName}</p>
              <h1 className="dashboard-header__title">Courses</h1>
            </div>
          </div>
          <span className="dashboard-header__date">{new Date().toDateString()}</span>
        </header>

        <div className="courses-toolbar">
          <CourseFilters
            search={search}
            semester={semester}
            onSearch={setSearch}
            onSemester={(value) => {
              setPage(1)
              setSemester(value)
            }}
            onClear={clearFilters}
            resultCount={pagination.total}
          />
          {(user?.role === "admin" || user?.role === "lecturer") && (
            <Link to="/courses/new" className="citech-btn courses-toolbar__new">
              + New Course
            </Link>
          )}
        </div>

        {loading ? (
          <div className="dashboard-loading" role="status">
            <div className="dashboard-loading__spinner" />
            <span>Loading courses…</span>
          </div>
        ) : error ? (
          <div className="courses-state courses-state--error" role="alert">
            <span className="courses-state__icon">⚠️</span>
            <h2>Couldn't load courses</h2>
            <p>{error}</p>
            <button type="button" className="citech-btn" onClick={() => setPage(1)}>
              Try again
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="courses-state courses-state--empty">
            <span className="courses-state__icon">🎓</span>
            <h2>No courses found</h2>
            <p>
              {debouncedSearch || semester
                ? "Adjust your search or clear the filters to see more courses."
                : "No courses have been assigned to you yet."}
            </p>
            {(debouncedSearch || semester) && (
              <button
                type="button"
                className="citech-btn citech-btn--outline"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="courses-grid">
              <div className="courses-summary">
                <p>
                  Showing <strong>{pagination.total}</strong> course
                  {pagination.total === 1 ? "" : "s"}.
                </p>
              </div>
              <div className="courses-grid__cards">
                {courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </div>

            {pagination.totalPages > 1 && (
              <nav className="courses-pagination" aria-label="Course pages">
                <button
                  type="button"
                  className="citech-btn citech-btn--outline"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  ← Previous
                </button>
                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="citech-btn citech-btn--outline"
                  disabled={page >= pagination.totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  Next →
                </button>
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default Courses