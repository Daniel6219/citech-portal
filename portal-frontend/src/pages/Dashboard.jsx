import { useEffect, useState } from "react"
import Sidebar from "../components/Sidebar"

function Dashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    fetch("http://localhost:5000/dashboard")
      .then((res) => res.json())
      .then((data) => setData(data))
  }, [])

  return (
    <div
      style={{
        display: "flex",
        backgroundColor: "#f1f5f9",
        minHeight: "100vh",
      }}
    >
      <Sidebar />

      <div style={{ padding: "40px", width: "100%" }}>
        <h1
          style={{
            fontSize: "50px",
            marginBottom: "30px",
          }}
        >
          Welcome to Your Dashboard
        </h1>

        {!data ? (
          <p>Loading...</p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: "20px",
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: "30px",
                borderRadius: "10px",
                width: "250px",
              }}
            >
              <h2>Courses</h2>
              <p>{data.courses} Active Courses</p>
            </div>

            <div
              style={{
                background: "#fff",
                padding: "30px",
                borderRadius: "10px",
                width: "250px",
              }}
            >
              <h2>Assignments</h2>
              <p>{data.assignments} Pending Tasks</p>
            </div>

            <div
              style={{
                background: "#fff",
                padding: "30px",
                borderRadius: "10px",
                width: "250px",
              }}
            >
              <h2>Attendance</h2>
              <p>{data.attendance}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard