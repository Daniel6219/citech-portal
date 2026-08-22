import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import CourseForm from "../components/CourseForm.jsx"

vi.mock("../utils/api.js", () => ({
  getToken: vi.fn(),
  clearToken: vi.fn(),
  getUser: vi.fn(),
  saveUser: vi.fn(),
  setToken: vi.fn(),
  apiFetch: vi.fn(),
  login: vi.fn(),
  getDashboard: vi.fn(),
  getProfile: vi.fn(),
  getAssignments: vi.fn(),
  getAttendance: vi.fn(),
  getAttendanceStats: vi.fn(),
  getCourses: vi.fn(),
  getCourseById: vi.fn(),
  createCourse: vi.fn(),
  updateCourse: vi.fn(),
  deleteCourse: vi.fn(),
  getCourseStudents: vi.fn(),
  addCourseStudent: vi.fn(),
  removeCourseStudent: vi.fn(),
}))

import { createCourse, updateCourse, getToken, getUser } from "../utils/api.js"

const renderForm = (props = {}) =>
  render(
    <MemoryRouter>
      <CourseForm mode="create" onSuccess={vi.fn()} {...props} />
    </MemoryRouter>
  )

describe("CourseForm", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    getToken.mockReturnValue("demo-token")
    getUser.mockReturnValue({ name: "Admin", role: "admin" })
  })

  it("shows validation errors instead of submitting an invalid form", async () => {
    const user = userEvent.setup()
    createCourse.mockResolvedValue({ id: "new", code: "CIT 999", title: "Test" })

    renderForm()
    await user.click(screen.getByRole("button", { name: "Create course" }))

    expect(await screen.findByText("Course code is required")).toBeInTheDocument()
    expect(screen.getByText("Course title is required")).toBeInTheDocument()
    expect(createCourse).not.toHaveBeenCalled()
  })

  it("submits a valid form and calls createCourse", async () => {
    const user = userEvent.setup()
    createCourse.mockResolvedValue({ id: "new", code: "CIT 999", title: "Test Course" })

    renderForm()
    await user.type(screen.getByLabelText("Course code"), "cit 999")
    await user.type(screen.getByLabelText("Course title"), "Test Course")
    await user.click(screen.getByRole("button", { name: "Create course" }))

    await waitFor(() => expect(createCourse).toHaveBeenCalledTimes(1))
    const payload = createCourse.mock.calls[0][0]
    expect(payload.code).toBe("CIT 999")
    expect(payload.title).toBe("Test Course")
    expect(payload.creditUnits).toBe(3)
  })

  it("prevents duplicate submissions while a request is in flight", async () => {
    const user = userEvent.setup()
    createCourse.mockReturnValue(new Promise(() => {})) // never settles

    renderForm()
    await user.type(screen.getByLabelText("Course code"), "CIT 999")
    await user.type(screen.getByLabelText("Course title"), "Test Course")
    const submitButton = screen.getByRole("button", { name: "Create course" })
    await user.click(submitButton)
    // While the request is pending the button is disabled and re-labelled.
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled()
    )
    expect(createCourse).toHaveBeenCalledTimes(1)
    // Attempting to submit again is blocked by the disabled state.
    await user.click(screen.getByRole("button", { name: "Saving…" })).catch(() => {})
    expect(createCourse).toHaveBeenCalledTimes(1)
  })

  it("shows server errors returned from the API", async () => {
    const user = userEvent.setup()
    const error = new Error("Course code already exists")
    error.status = 409
    createCourse.mockRejectedValue(error)

    renderForm()
    await user.type(screen.getByLabelText("Course code"), "CIT 999")
    await user.type(screen.getByLabelText("Course title"), "Test Course")
    await user.click(screen.getByRole("button", { name: "Create course" }))

    expect(await screen.findByText("Course code already exists")).toBeInTheDocument()
  })

  it("pre-fills fields and submits an update in edit mode", async () => {
    const user = userEvent.setup()
    updateCourse.mockResolvedValue({ id: "c1", code: "CIT 301", title: "Web Development" })

    renderForm({
      mode: "edit",
      initialValue: {
        id: "c1",
        code: "CIT 301",
        title: "Web Development",
        description: "desc",
        creditUnits: 4,
        semester: "First",
        academicSession: "2024/2025",
        lecturer: { name: "Prof. A. Musa", email: "a@citech.com" },
        venue: "Lab 1",
        enrollmentStatus: "Open",
        schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
      },
    })

    expect(screen.getByLabelText("Course code")).toHaveValue("CIT 301")
    expect(screen.getByLabelText("Course title")).toHaveValue("Web Development")

    await user.click(screen.getByRole("button", { name: "Save changes" }))
    await waitFor(() => expect(updateCourse).toHaveBeenCalledWith("c1", expect.any(Object)))
  })
})