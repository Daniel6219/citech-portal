const API_URL = "http://localhost:5000"

export const getToken = () => localStorage.getItem("token")

export const setToken = (token) => localStorage.setItem("token", token)

export const clearToken = () => localStorage.removeItem("token")

export const apiFetch = async (path, options = {}) => {
  const token = getToken()
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || "Request failed")
  }

  return data
}

export const login = (email, password) =>
  apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })

export const getDashboard = () => apiFetch("/api/dashboard")

export const getCourses = () => apiFetch("/api/courses")

export const getAssignments = () => apiFetch("/api/assignments")

export const getProfile = () => apiFetch("/api/auth/profile")
