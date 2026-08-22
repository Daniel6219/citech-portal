import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import CourseDetails from "../components/CourseDetails.jsx"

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

import { deleteCourse, getCourseStudents, getUser } from "../utils/api.js"

const COURSE = {
  id: "c1",
  code: "CIT 301",
  title: "Full Stack Web Development",
  description: "A great course",
  creditUnits: 4,
  semester: "First",
  academicSession: "2024/2025",
  lecturer: { id: "l1", name: "Prof. A. Musa", email: "l1@citech.com" },
  schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
  venue: "Computer Lab 1",
  enrollmentStatus: "Open",
  enrolledStudents: [{ id: "s1", name: "Daniel Adesola", email: "d@citech.com" }],
}

const renderDetails = (role) => {
  getUser.mockReturnValue({ name: "User", role })
  return render(
    <MemoryRouter initialEntries={["/courses/c1"]}>
      <CourseDetails course={COURSE} />
    </MemoryRouter>
  )
}

describe("CourseDetails", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    getCourseStudents.mockResolvedValue({ students: [] })
    deleteCourse.mockResolvedValue({ message: "Course deleted", id: "c1" })
  })

  it("shows the course code, title, facts and schedule", () => {
    renderDetails("student")
    expect(screen.getByText(/CIT 301 · Full Stack Web Development/)).toBeInTheDocument()
    expect(screen.getByText("Computer Lab 1")).toBeInTheDocument()
    expect(screen.getByText("4 credit units")).toBeInTheDocument()
    expect(screen.getByText(/Monday/)).toBeInTheDocument()
  })

  it("does not show manage actions to students", () => {
    renderDetails("student")
    expect(screen.queryByRole("link", { name: "Edit course" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Delete course/ })).not.toBeInTheDocument()
  })

  it("shows edit and delete actions to administrators", async () => {
    renderDetails("admin")
    expect(screen.getByRole("link", { name: "Edit course" })).toHaveAttribute(
      "href",
      "/courses/c1/edit"
    )
    expect(screen.getByRole("button", { name: /Delete course/ })).toBeInTheDocument()
    // The students panel is rendered for managers.
    await waitFor(() => expect(getCourseStudents).toHaveBeenCalledWith("c1"))
  })

  it("deletes the course after confirmation", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true)

    renderDetails("admin")
    await user.click(screen.getByRole("button", { name: /Delete course/ }))
    await waitFor(() => expect(deleteCourse).toHaveBeenCalledWith("c1"))

    confirmSpy.mockRestore()
  })

  it("does not delete when the user cancels the confirmation", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false)

    renderDetails("admin")
    await user.click(screen.getByRole("button", { name: /Delete course/ }))
    expect(deleteCourse).not.toHaveBeenCalled()

    confirmSpy.mockRestore()
  })

  it("surfaces delete errors", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true)
    deleteCourse.mockRejectedValue(new Error("Cannot delete course"))

    renderDetails("admin")
    await user.click(screen.getByRole("button", { name: /Delete course/ }))
    expect(await screen.findByText("Cannot delete course")).toBeInTheDocument()

    confirmSpy.mockRestore()
  })
})