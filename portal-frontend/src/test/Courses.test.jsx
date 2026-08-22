import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, waitFor, fireEvent } from "@testing-library/react"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import Courses from "../pages/Courses.jsx"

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

import {
  getCourses,
  getToken,
  clearToken,
  getUser,
} from "../utils/api.js"

const COURSES = [
  {
    id: "c1",
    code: "CIT 301",
    title: "Full Stack Web Development",
    shortName: "CIT 301",
    description: "desc",
    creditUnits: 4,
    semester: "First",
    academicSession: "2024/2025",
    lecturer: { id: "l1", name: "Prof. A. Musa", email: "l1@citech.com" },
    schedule: [{ day: "Monday", startTime: "09:00", endTime: "11:00" }],
    venue: "Computer Lab 1",
    enrollmentStatus: "Open",
    progress: 35,
    enrolledStudents: [],
  },
  {
    id: "c2",
    code: "CIT 205",
    title: "Data Structures",
    shortName: "CIT 205",
    description: "DSA",
    credit: 3,
    semester: "Second",
    academicSession: "2024/2025",
    lecturer: { id: "l2", name: "Dr. S. Grace", email: "l2@citech.com" },
    schedule: [],
    venue: "Room 302",
    enrollmentStatus: "Closed",
    progress: 0,
    enrolledStudents: [],
  },
]

const renderCourses = (user, token = "demo-token") => {
  getUser.mockReturnValue(user)
  getToken.mockReturnValue(token)
  return render(
    <MemoryRouter initialEntries={["/courses"]}>
      <Routes>
        <Route path="/courses" element={<Courses />} />
      </Routes>
    </MemoryRouter>
  )
}

describe("Courses page", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it("shows a loading state while fetching", () => {
    getCourses.mockReturnValue(new Promise(() => {}))
    renderCourses({ name: "Admin", role: "admin" })
    expect(screen.getByText("Loading courses…")).toBeInTheDocument()
  })

  it("renders the list of courses", async () => {
    getCourses.mockResolvedValue({
      courses: COURSES,
      pagination: { page: 1, totalPages: 1, total: 2 },
    })
    renderCourses({ name: "Admin", role: "admin" })

    expect(await screen.findByText(/Full Stack Web Development/)).toBeInTheDocument()
    expect(screen.getByText(/Data Structures/)).toBeInTheDocument()
  })

  it("renders the empty state with no courses", async () => {
    getCourses.mockResolvedValue({
      courses: [],
      pagination: { page: 1, totalPages: 1, total: 0 },
    })
    renderCourses({ name: "Student", role: "student" })
    expect(await screen.findByText("No courses found")).toBeInTheDocument()
  })

  it("renders the error state when the request fails", async () => {
    const error = new Error("Backend exploded")
    error.status = 500
    getCourses.mockRejectedValue(error)
    renderCourses({ name: "Student", role: "student" })
    expect(await screen.findByText(/Backend exploded/)).toBeInTheDocument()
  })

  it("shows the New Course action for administrators", async () => {
    getCourses.mockResolvedValue({
      courses: COURSES,
      pagination: { page: 1, totalPages: 1, total: 2 },
    })
    renderCourses({ name: "Admin", role: "admin" })
    expect(
      await screen.findByRole("link", { name: /New Course/ })
    ).toHaveAttribute("href", "/courses/new")
  })

  it("hides the New Course action for students", async () => {
    getCourses.mockResolvedValue({
      courses: COURSES,
      pagination: { page: 1, totalPages: 1, total: 2 },
    })
    renderCourses({ name: "Student", role: "student" })
    await screen.findByText(/Full Stack Web Development/)
    expect(screen.queryByRole("link", { name: /New Course/ })).not.toBeInTheDocument()
  })

  it("links every course card to the details route", async () => {
    getCourses.mockResolvedValue({
      courses: COURSES,
      pagination: { page: 1, totalPages: 1, total: 2 },
    })
    renderCourses({ name: "Student", role: "student" })
    await screen.findByText(/Full Stack Web Development/)
    expect(screen.getByRole("link", { name: /View course CIT 301 Full Stack Web Development/ })).toHaveAttribute(
      "href",
      "/courses/c1"
    )
  })

  it("searches as the user types (debounced) and filters by semester", async () => {
    getCourses.mockResolvedValue({
      courses: COURSES,
      pagination: { page: 1, totalPages: 1, total: 2 },
    })
    renderCourses({ name: "Admin", role: "admin" })
    await screen.findByText(/Full Stack Web Development/)

    const searchInput = screen.getByLabelText("Search")
    fireEvent.change(searchInput, { target: { value: "Data" } })
    await waitFor(() => expect(getCourses).toHaveBeenCalledWith({ search: "Data", semester: "", page: 1 }))

    const semesterSelect = screen.getByLabelText("Semester")
    fireEvent.change(semesterSelect, { target: { value: "First" } })
    await waitFor(() =>
      expect(getCourses).toHaveBeenCalledWith({ search: "Data", semester: "First", page: 1 })
    )
  })

  it("redirects to login when there is no token", async () => {
    renderCourses({ name: "Student", role: "student" }, null)
    await waitFor(() => {
      expect(getCourses).not.toHaveBeenCalled()
    })
  })
})