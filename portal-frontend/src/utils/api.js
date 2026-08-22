const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

export const getToken = () => localStorage.getItem("token")

export const setToken = (token) => localStorage.setItem("token", token)

export const clearToken = () => localStorage.removeItem("token")

export const saveUser = (user) => localStorage.setItem("citech_user", JSON.stringify(user))

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("citech_user") || "null")
  } catch {
    return null
  }
}

export const apiFetch = async (path, options = {}) => {
  const token = getToken()
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error("Network error — is the backend running?")
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    // Expired / invalid session: drop the token so the next navigation
    // redirects the user to the login screen.
    if (response.status === 401) clearToken()
    const error = new Error(data.message || "Request failed")
    error.status = response.status
    throw error
  }

  return data
}

export const login = (email, password) =>
  apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })

export const getDashboard = () => apiFetch("/api/dashboard")

export const getProfile = () => apiFetch("/api/auth/profile")

export const getAssignments = () => apiFetch("/api/assignments")

export const getAttendance = () => apiFetch("/api/attendance")

export const getAttendanceStats = () => apiFetch("/api/attendance/stats")

/* ---------------- Courses ---------------- */

export const getCourses = (params = {}) => {
  const query = new URLSearchParams()
  if (params.search) query.set("search", params.search)
  if (params.semester) query.set("semester", params.semester)
  if (params.page) query.set("page", String(params.page))
  if (params.limit) query.set("limit", String(params.limit))
  const qs = query.toString()
  return apiFetch(`/api/courses${qs ? `?${qs}` : ""}`)
}

export const getCourseById = (id) => apiFetch(`/api/courses/${encodeURIComponent(id)}`)

export const createCourse = (payload) =>
  apiFetch("/api/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  })

export const updateCourse = (id, payload) =>
  apiFetch(`/api/courses/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })

export const deleteCourse = (id) =>
  apiFetch(`/api/courses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })

export const getCourseStudents = (id) =>
  apiFetch(`/api/courses/${encodeURIComponent(id)}/students`)

export const addCourseStudent = (id, studentId) =>
  apiFetch(`/api/courses/${encodeURIComponent(id)}/students`, {
    method: "POST",
    body: JSON.stringify({ studentId }),
  })

export const removeCourseStudent = (id, studentId) =>
  apiFetch(`/api/courses/${encodeURIComponent(id)}/students/${encodeURIComponent(studentId)}`, {
    method: "DELETE",
  })
