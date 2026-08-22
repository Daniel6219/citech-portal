import { Link } from "react-router-dom"

function CourseCard({ course }) {
  const status = course.enrollmentStatus || course.status || "Open"
  const color = course.color || "#1e90ff"
  const title = course.title || course.name || "Untitled Course"
  const code = course.code || course.shortName || ""
  const instructor = course.lecturer?.name || course.instructor || "CITech Faculty"

  return (
    <Link
      to={`/courses/${course.id}`}
      style={{ textDecoration: "none" }}
      className="course-card"
      aria-label={`View course ${code} ${title}`}
    >
      <div className="course-card__top">
        <span className="course-card__avatar" style={{ background: color }}>
          {code.replace(/\s/g, "") || title.slice(0, 2).toUpperCase()}
        </span>
        <span className={`badge badge--${status === "Open" ? "active" : "closed"}`}>
          {status}
        </span>
      </div>

      <h3 className="course-card__title">{code ? `${code} · ${title}` : title}</h3>
      <p className="course-card__instructor">{instructor}</p>

      <div className="course-card__meta">
        <span>{course.creditUnits} credit unit{course.creditUnits === 1 ? "" : "s"}</span>
        <span>{course.semester}</span>
      </div>

      <div className="course-card__progress">
        <div className="course-card__progress-label">
          <span>Progress</span>
          <span>{course.progress || 0}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${course.progress || 0}%`, background: color }}
          />
        </div>
      </div>

      <span className="course-card__action">View Course →</span>
    </Link>
  )
}

export default CourseCard