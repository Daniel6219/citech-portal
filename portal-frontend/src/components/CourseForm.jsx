import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { createCourse, updateCourse, getToken } from "../utils/api.js"
import {
  SEMESTERS,
  ENROLLMENT_STATUSES,
  SCHEDULE_DAYS,
  emptyCourseForm,
  courseToForm,
  validateCourseForm,
  courseFormToPayload,
  currentUser,
  canCreateCourses,
} from "../utils/courseUtils.js"

const getErrorMessage = (error) => error?.message || "Something went wrong"

function CourseForm({ mode = "create", initialValue = null, onSuccess }) {
  const navigate = useNavigate()
  const isEdit = mode === "edit"

  const [values, setValues] = useState(() =>
    isEdit && initialValue ? courseToForm(initialValue) : emptyCourseForm()
  )
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const submittedRef = useRef(false)

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }
    const user = currentUser()
    if (!user || !canCreateCourses(user)) {
      navigate("/courses")
    }
  }, [navigate])

  useEffect(() => {
    if (isEdit && initialValue) {
      setValues(courseToForm(initialValue))
    }
  }, [isEdit, initialValue])

  const updateField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  const updateScheduleSlot = (index, field, value) => {
    setValues((prev) => {
      const schedule = prev.schedule.map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      )
      return { ...prev, schedule }
    })
  }

  const addScheduleSlot = () => {
    setValues((prev) => ({
      ...prev,
      schedule: [...prev.schedule, { day: "Monday", startTime: "08:00", endTime: "10:00" }],
    }))
  }

  const removeScheduleSlot = (index) => {
    setValues((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || submittedRef.current) return
    submittedRef.current = true
    setServerError("")

    const nextErrors = validateCourseForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      submittedRef.current = false
      return
    }

    setSubmitting(true)
    try {
      const payload = courseFormToPayload(values)
      const course = isEdit
        ? await updateCourse(initialValue.id, payload)
        : await createCourse(payload)

      if (onSuccess) {
        onSuccess(course)
      } else {
        navigate(`/courses/${course.id}`)
      }
    } catch (error) {
      setServerError(getErrorMessage(error))
      submittedRef.current = false
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="course-form" onSubmit={handleSubmit} noValidate>
      <div className="course-form__row">
        <div className="course-form__field">
          <label htmlFor="course-code">Course code</label>
          <input
            id="course-code"
            type="text"
            value={values.code}
            placeholder="e.g. CIT 301"
            onChange={(event) => updateField("code", event.target.value)}
            aria-invalid={Boolean(errors.code)}
            aria-describedby={errors.code ? "course-code-error" : undefined}
          />
          {errors.code && (
            <span className="course-form__error" id="course-code-error">
              {errors.code}
            </span>
          )}
        </div>

        <div className="course-form__field">
          <label htmlFor="course-title">Course title</label>
          <input
            id="course-title"
            type="text"
            value={values.title}
            placeholder="e.g. Web Development"
            onChange={(event) => updateField("title", event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "course-title-error" : undefined}
          />
          {errors.title && (
            <span className="course-form__error" id="course-title-error">
              {errors.title}
            </span>
          )}
        </div>
      </div>

      <div className="course-form__row">
        <div className="course-form__field">
          <label htmlFor="course-credit-units">Credit units</label>
          <input
            id="course-credit-units"
            type="number"
            min="1"
            max="12"
            value={values.creditUnits}
            onChange={(event) => updateField("creditUnits", event.target.value)}
            aria-invalid={Boolean(errors.creditUnits)}
          />
          {errors.creditUnits && (
            <span className="course-form__error">{errors.creditUnits}</span>
          )}
        </div>

        <div className="course-form__field">
          <label htmlFor="course-semester">Semester</label>
          <select
            id="course-semester"
            value={values.semester}
            onChange={(event) => updateField("semester", event.target.value)}
          >
            {SEMESTERS.map((value) => (
              <option key={value} value={value}>
                {value} Semester
              </option>
            ))}
          </select>
        </div>

        <div className="course-form__field">
          <label htmlFor="course-session">Academic session</label>
          <input
            id="course-session"
            type="text"
            value={values.academicSession}
            placeholder="e.g. 2024/2025"
            onChange={(event) => updateField("academicSession", event.target.value)}
            aria-invalid={Boolean(errors.academicSession)}
          />
          {errors.academicSession && (
            <span className="course-form__error">{errors.academicSession}</span>
          )}
        </div>
      </div>

      <div className="course-form__row">
        <div className="course-form__field">
          <label htmlFor="course-lecturer-name">Lecturer name</label>
          <input
            id="course-lecturer-name"
            type="text"
            value={values.lecturerName}
            placeholder="e.g. Prof. A. Musa"
            onChange={(event) => updateField("lecturerName", event.target.value)}
          />
        </div>
        <div className="course-form__field">
          <label htmlFor="course-lecturer-email">Lecturer email</label>
          <input
            id="course-lecturer-email"
            type="email"
            value={values.lecturerEmail}
            placeholder="lecturer@citech.com"
            onChange={(event) => updateField("lecturerEmail", event.target.value)}
          />
        </div>
      </div>

      <div className="course-form__row">
        <div className="course-form__field">
          <label htmlFor="course-venue">Venue</label>
          <input
            id="course-venue"
            type="text"
            value={values.venue}
            placeholder="e.g. Computer Lab 1"
            onChange={(event) => updateField("venue", event.target.value)}
          />
        </div>
        <div className="course-form__field">
          <label htmlFor="course-enrollment">Enrollment status</label>
          <select
            id="course-enrollment"
            value={values.enrollmentStatus}
            onChange={(event) => updateField("enrollmentStatus", event.target.value)}
          >
            {ENROLLMENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="course-form__field">
        <label htmlFor="course-description">Description</label>
        <textarea
          id="course-description"
          rows="4"
          value={values.description}
          placeholder="Short description of the course content"
          onChange={(event) => updateField("description", event.target.value)}
        />
      </div>

      <fieldset className="course-form__schedule">
        <legend>Schedule</legend>
        {errors.schedule && <span className="course-form__error">{errors.schedule}</span>}
        {values.schedule.map((slot, index) => (
          <div className="course-form__schedule-row" key={index}>
            <select
              aria-label={`Schedule slot ${index + 1} day`}
              value={slot.day}
              onChange={(event) => updateScheduleSlot(index, "day", event.target.value)}
            >
              {SCHEDULE_DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
            <input
              type="time"
              aria-label={`Schedule slot ${index + 1} start time`}
              value={slot.startTime}
              onChange={(event) => updateScheduleSlot(index, "startTime", event.target.value)}
            />
            <span className="course-form__schedule-sep">to</span>
            <input
              type="time"
              aria-label={`Schedule slot ${index + 1} end time`}
              value={slot.endTime}
              onChange={(event) => updateScheduleSlot(index, "endTime", event.target.value)}
            />
            <button
              type="button"
              className="citech-btn citech-btn--ghost"
              onClick={() => removeScheduleSlot(index)}
              disabled={values.schedule.length === 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="citech-btn citech-btn--outline"
          onClick={addScheduleSlot}
          disabled={values.schedule.length >= 5}
        >
          + Add another slot
        </button>
      </fieldset>

      {serverError && (
        <p className="course-form__server-error" role="alert">
          {serverError}
        </p>
      )}

      <div className="course-form__actions">
        <button
          type="button"
          className="citech-btn citech-btn--outline"
          onClick={() => navigate("/courses")}
        >
          Cancel
        </button>
        <button type="submit" className="citech-btn" disabled={submitting}>
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Create course"}
        </button>
      </div>
    </form>
  )
}

export default CourseForm