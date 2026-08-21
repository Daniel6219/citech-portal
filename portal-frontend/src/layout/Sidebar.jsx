import { Link } from "react-router-dom"

function Sidebar() {
  return (
    <div
      style={{
        width: "250px",
        background: "#020c2b",
        color: "#fff",
        minHeight: "100vh",
        padding: "30px",
      }}
    >
      <h2>CITech Portal</h2>

      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          marginTop: "40px",
        }}
      >
        <Link
          to="/dashboard"
          style={{ color: "#fff", textDecoration: "none" }}
        >
          Dashboard
        </Link>

        <Link
          to="/courses"
          style={{ color: "#fff", textDecoration: "none" }}
        >
          Courses
        </Link>

        <Link
          to="/assignments"
          style={{ color: "#fff", textDecoration: "none" }}
        >
          Assignments
        </Link>

        <Link
          to="/profile"
          style={{ color: "#fff", textDecoration: "none" }}
        >
          Profile
        </Link>
      </nav>
    </div>
  )
}

export default Sidebar