import { useEffect, useState } from "react"
import { getCourseStudents, addCourseStudent, removeCourseStudent } from "../utils/api.js"
import { currentUser, canManageStudents } from "../utils/courseUtils.js"

function CourseStudents({ courseId }) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [studentInput, setStudentInput] = useState("")
  const [adding, setAdding] = useState(false)
  const [removingId, setRemovingId] = useState("")
  const user = currentUser()
  const canManage = canManageStudents(user)

  const loadStudents = () => {
    setLoading(true)
    setError("")
    getCourseStudents(courseId)
      .then((data) => setStudents(data.students || []))
      .catch((err) => setError(err.message || "Failed to load students"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadStudents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!studentInput.trim() || adding) return
    setAdding(true)
    setError("")
    try {
      await addCourseStudent(courseId, studentInput.trim())
      setStudentInput("")
      loadStudents()
    } catch (err) {
      setError(err.message || "Failed to add student")
    } finally {
      setAdding(false)
    }
  }

  const handleRemove = async (student) => {
    if (!window.confirm(`Remove ${student.name} from this course?`)) return
    setRemovingId(student.id)
    setError("")
    try {
      await removeCourseStudent(courseId, student.id)
      loadStudents()
    } catch (err) {
      setError(err.message || "Failed to remove student")
    } finally {
      setRemovingId("")
    }
  }

  if (loading) {
    return (
      <div className="course-students course-students--state">
        <span className="dashboard-loading__spinner" aria-hidden="true" />
        <p>Loading enrolled students…</p>
      </div>
    )
  }

  return (
    <section className="course-students" aria-labelledby="course-students-title">
      <div className="course-students__header">
        <h3 id="course-students-title">Enrolled students ({students.length})</h3>
      </div>

      {error && (
        <p className="course-form__server-error" role="alert">
          {error}
        </p>
      )}

      {students.length === 0 ? (
        <p className="course-students__empty">
          No students are enrolled in this course yet.
        </p>
      ) : (
        <ul className="course-students__list">
          {students.map((student) => (
            <li key={student.id} className="course-students__item">
              <div className="course-students__avatar">
                {student.name?.slice(0, 2).toUpperCase() || "?"}
              </div>
              <div className="course-students__info">
                <strong>{student.name}</strong>
                <span>{student.email}</span>
              </div>
              {canManage && (
                <button
                  type="button"
                  className="citech-btn citech-btn--ghost course-students__remove"
                  onClick={() => handleRemove(student)}
                  disabled={removingId === student.id}
                >
                  {removingId === student.id ? "Removing…" : "Remove"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canManage && (
        <form className="course-students__add" onSubmit={handleAdd}>
          <label htmlFor="add-student-input">Add a student (id or email)</label>
          <div className="course-students__add-row">
            <input
              id="add-student-input"
              type="text"
              value={studentInput}
              placeholder="e.g. student-1 or student@citech.com"
              onChange={(event) => setStudentInput(event.target.value)}
            />
            <button
              type="submit"
              className="citech-btn"
              disabled={adding || !studentInput.trim()}
            >
              {adding ? "Adding…" : "Add student"}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default CourseStudents