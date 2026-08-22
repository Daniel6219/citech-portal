import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { apiFetch, getCourses, getToken, setToken, clearToken } from "../utils/api.js"

const jsonResponse = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
})

describe("apiFetch", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("sends the JWT token on protected requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }))
    vi.stubGlobal("fetch", fetchMock)

    setToken("my-token")
    await apiFetch("/api/courses")

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain("/api/courses")
    expect(options.headers.Authorization).toBe("Bearer my-token")
  })

  it("returns parsed JSON on success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { courses: [] })))
    const data = await apiFetch("/api/courses")
    expect(data).toEqual({ courses: [] })
  })

  it("clears the token and throws a typed error on 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(401, { message: "Not authorized, no token" }))
    )
    setToken("expired-token")
    expect(getToken()).toBe("expired-token")

    const error = await apiFetch("/api/courses").catch((err) => err)
    expect(error.message).toContain("Not authorized")
    expect(error.status).toBe(401)
    expect(getToken()).toBeNull()
  })

  it("attaches the HTTP status to thrown errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(409, { message: "Course code already exists" }))
    )
    const error = await apiFetch("/api/courses").catch((err) => err)
    expect(error.status).toBe(409)
    expect(error.message).toContain("already exists")
  })

  it("throws a friendly message when the backend is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")))
    const error = await apiFetch("/api/courses").catch((err) => err)
    expect(error.message).toMatch(/network/i)
  })
})

describe("getCourses", () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it("builds the search, semester and page query parameters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { courses: [] }))
    vi.stubGlobal("fetch", fetchMock)

    await getCourses({ search: "dbms", semester: "First", page: 2, limit: 12 })

    const [url, options] = fetchMock.mock.calls[0]
    expect(options.method).toBeUndefined()
    expect(url).toContain("/api/courses")
    expect(url).toContain("search=dbms")
    expect(url).toContain("semester=First")
    expect(url).toContain("page=2")
    expect(url).toContain("limit=12")
  })

  it("omits empty query parameters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { courses: [] }))
    vi.stubGlobal("fetch", fetchMock)

    await getCourses({})

    const [url] = fetchMock.mock.calls[0]
    expect(url).not.toContain("?")
  })
})