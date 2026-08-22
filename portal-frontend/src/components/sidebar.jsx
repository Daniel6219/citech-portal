import { Link, useNavigate, useLocation } from "react-router-dom"
import { clearToken } from "../utils/api"

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "▦" },
  { to: "/courses", label: "Courses", icon: "🎓" },
  { to: "/assignments", label: "Assignments", icon: "📝" },
  { to: "/attendance", label: "Attendance", icon: "📅" },
  { to: "/profile", label: "Profile", icon: "👤" },
]

function Sidebar({ onNavigate }) {
  const navigate = useNavigate()
  const location = useLocation()
  const current = location?.pathname || ""

  const handleLogout = () => {
    clearToken()
    if (onNavigate) onNavigate()
    navigate("/")
  }

  return (
    <div className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">CT</span>
        <div>
          <h2 className="sidebar__title">CITech Portal</h2>
          <p className="sidebar__sub">Crownland Institute</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        {NAV_ITEMS.map((item) => {
          const isActive = current.startsWith(item.to)
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => onNavigate && onNavigate()}
              className={`sidebar__link${isActive ? " sidebar__link--active" : ""}`}
            >
              <span className="sidebar__icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="sidebar__footer">
        <button type="button" onClick={handleLogout} className="sidebar__logout">
          ⏻ Logout
        </button>
      </div>
    </div>
  )
}

export default Sidebar