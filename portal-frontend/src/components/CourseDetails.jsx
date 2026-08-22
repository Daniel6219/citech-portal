import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { deleteCourse } from "../utils/api.js"
import { currentUser, canManageCourses, canDeleteCourses } from "../utils/courseUtils.js"
import CourseStudents from "./CourseStudents.jsx"

function DetailRow({ label, value }) {
  return (
    <div className="course-detail__fact">
      <dt>{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  )
}

function CourseDetails({ course }) {
  const navigate = useNavigate()
  const user = currentUser()
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState("")

  const color = course.color || "#1e90ff"
  const title = course.title || course.name || "Untitled Course"
  const code = course.code || course.shortName || ""
  const lecturerName = course.lecturer?.name || course.instructor || "CITech Faculty"
  const lecturerEmail = course.lecturer?.email || ""
  const statusClass = course.enrollmentStatus === "Open" ? "active" : "closed"

  const formatSchedule = () =>
    (course.schedule || []).map((slot, index) => (
      <li key={index} className="course-detail__schedule-slot">
        <strong>{slot.day}</strong>
        <span>
          {slot.startTime}
          {slot.endTime ? ` – ${slot.endTime}` : ""}
        </span>
      </li>
    ))

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete course "${code} — ${title}"? This action cannot be undone.`
    )
    if (!confirmed) return
    setDeleting(true)
    setError("")
    try {
      await deleteCourse(course.id)
      navigate("/courses")
    } catch (err) {
      setError(err.message || "Failed to delete course")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="course-details">
      <section className="course-detail__hero">
        <div className="course-detail__hero-info">
          <span className="course-detail__hero-avatar" style={{ background: color }}>
            {code.replace(/\s/g, "") || title.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h2>{code ? `${code} · ${title}` : title}</h2>
            <p>
              {lecturerName}
              {lecturerEmail ? ` · ${lecturerEmail}` : ""}
            </p>
          </div>
        </div>
        <div className="course-detail__hero-badges">
          <span className={`badge badge--${statusClass}`}>
            {course.enrollmentStatus || "Open"}
          </span>
          <span className="badge badge--enrolled">
            {course.creditUnits} credit unit{course.creditUnits === 1 ? "" : "s"}
          </span>
        </div>
      </section>

      {error && (
        <p className="course-form__server-error" role="alert">
          {error}
        </p>
      )}

      {(canManageCourses(user) || canDeleteCourses(user)) && (
        <div className="course-detail__actions">
          {canManageCourses(user) && (
            <Link to={`/courses/${course.id}/edit`} className="citech-btn">
              Edit course
            </Link>
          )}
          {canDeleteCourses(user) && (
            <button
              type="button"
              className="citech-btn citech-btn--danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete course"}
            </button>
          )}
        </div>
      )}

      <section className="course-detail__facts">
        <dl>
          <DetailRow label="Course code" value={code} />
          <DetailRow label="Semester" value={course.semester} />
          <DetailRow label="Academic session" value={course.academicSession} />
          <DetailRow label="Venue" value={course.venue} />
          <DetailRow label="Lecturer" value={lecturerName} />
          <DetailRow
            label="Enrolled students"
            value={String(course.enrolledStudentsCount ?? course.enrolledStudents?.length ?? 0)}
          />
        </dl>
      </section>

      <section className="course-detail__description">
        <h3>About this course</h3>
        <p>{course.description || "No description has been provided yet."}</p>
      </section>

      {(course.schedule || []).length > 0 && (
        <section className="course-detail__schedule">
          <h3>Schedule</h3>
          <ul>{formatSchedule()}</ul>
        </section>
      )}

      {canManageCourses(user) && <CourseStudents courseId={course.id} />}
    </div>
  )
}

export default CourseDetails