import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import { getAttendance, getToken } from "../utils/api"
import "./Attendance.css"

const FALLBACK = {
  rate: "92%",
  records: [
    { id: "att1", course: "Full Stack Web Development", date: "2026-02-10", status: "present" },
    { id: "att2", course: "Data Structures & Algorithms", date: "2026-02-10", status: "present" },
    { id: "att3", course: "UI/UX Design Principles", date: "2026-02-09", status: "absent" },
    { id: "att4", course: "Database Management Systems", date: "2026-02-09", status: "present" },
  ],
}

function Attendance() {
  const navigate = useNavigate()
  const [data, setData] = useState(FALLBACK)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }
    getAttendance()
      .then((res) => {
        if (res && res.rate) setData(res)
      })
      .catch(() => {
        // Keep the fallback data if the backend is unreachable.
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const presentCount = data.records.filter((r) => r.status === "present").length

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "dashboard-layout--sidebar-open" : ""}`}>
      <div className="dashboard-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      <aside className="dashboard-sidebar">
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header__left">
            <button
              type="button"
              className="dashboard-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <span /><span /><span />
            </button>
            <div>
              <p className="dashboard-header__greeting">Academic Records</p>
              <h1 className="dashboard-header__title">My Attendance</h1>
            </div>
          </div>
          <span className="dashboard-header__date">{new Date().toDateString()}</span>
        </header>

        {loading ? (
          <div className="dashboard-loading">
            <div className="dashboard-loading__spinner" />
            <span>Loading attendance…</span>
          </div>
        ) : (
          <div className="attendance-grid">
            <section className="attendance-overview">
              <div className="attendance-overview__main">
                <div className="attendance-overview__label">Attendance Rate</div>
                <div className="attendance-overview__value">{data.rate}</div>
              </div>
              <div className="attendance-overview__stats">
                <div className="attendance-stat">
                  <span className="attendance-stat__num">{presentCount}</span>
                  <span className="attendance-stat__label">Present</span>
                </div>
                <div className="attendance-stat">
                  <span className="attendance-stat__num">{data.records.length - presentCount}</span>
                  <span className="attendance-stat__label">Absent</span>
                </div>
                <div className="attendance-stat">
                  <span className="attendance-stat__num">{data.records.length}</span>
                  <span className="attendance-stat__label">Total Sessions</span>
                </div>
              </div>
            </section>

            <section className="dashboard-card attendance-table-card">
              <div className="section-header">
                <h2>Attendance History</h2>
              </div>
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.records.map((record) => (
                    <tr key={record.id}>
                      <td>{record.course}</td>
                      <td>{record.date}</td>
                      <td>
                        <span className={`badge badge--${record.status === "present" ? "active" : "pending"}`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

export default Attendance