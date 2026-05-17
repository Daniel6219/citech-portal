import { Link } from "react-router-dom"

function Sidebar() {
  return (
    <div
      style={{
        width: "250px",
        backgroundColor: "#0f172a",
        color: "#fff",
        padding: "20px",
        height: "100vh",
      }}
    >
      <h2 style={{ marginBottom: "40px" }}>CITech Portal</h2>

      <ul
        style={{
          listStyle: "none",
          padding: 0,
        }}
      >
        <li style={{ marginBottom: "20px" }}>
          <Link
            to="/dashboard"
            style={{
              color: "#fff",
              textDecoration: "none",
            }}
          >
            Dashboard
          </Link>
        </li>

        <li style={{ marginBottom: "20px" }}>
          <Link
            to="/courses"
            style={{
              color: "#fff",
              textDecoration: "none",
            }}
          >
            Courses
          </Link>
        </li>

        <li style={{ marginBottom: "20px" }}>
          <Link
            to="/assignments"
            style={{
              color: "#fff",
              textDecoration: "none",
            }}
          >
            Assignments
          </Link>
        </li>

        <li style={{ marginBottom: "20px" }}>
          <Link
            to="/profile"
            style={{
              color: "#fff",
              textDecoration: "none",
            }}
          >
            Profile
          </Link>
        </li>
      </ul>
    </div>
  )
}

export default Sidebar