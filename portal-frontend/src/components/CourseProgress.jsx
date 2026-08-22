function CourseProgress({ percent = 0, color = "#1e90ff", label = "Course Progress" }) {
  return (
    <div className="course-progress">
      <div className="course-progress__header">
        <span>{label}</span>
        <strong>{percent}%</strong>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: color }}
        />
      </div>
    </div>
  )
}

export default CourseProgress