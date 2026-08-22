import { SEMESTERS } from "../utils/courseUtils.js"

function CourseFilters({ search, semester, onSearch, onSemester, onClear, resultCount }) {
  const hasFilters = Boolean(search || semester)

  return (
    <div className="courses-filters" role="search" aria-label="Filter courses">
      <div className="courses-filters__field courses-filters__field--search">
        <label htmlFor="course-search">Search</label>
        <input
          id="course-search"
          type="search"
          value={search}
          placeholder="Search by code, title or lecturer"
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>

      <div className="courses-filters__field">
        <label htmlFor="course-semester">Semester</label>
        <select
          id="course-semester"
          value={semester}
          onChange={(event) => onSemester(event.target.value)}
        >
          <option value="">All semesters</option>
          {SEMESTERS.map((value) => (
            <option key={value} value={value}>
              {value} Semester
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          className="citech-btn citech-btn--outline courses-filters__clear"
          onClick={onClear}
        >
          Clear filters
        </button>
      )}

      {typeof resultCount === "number" && (
        <p className="courses-filters__count" role="status">
          {resultCount} course{resultCount === 1 ? "" : "s"}
        </p>
      )}
    </div>
  )
}

export default CourseFilters