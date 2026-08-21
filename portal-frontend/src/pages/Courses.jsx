import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import { getCourses, getToken } from "../utils/api"

function Courses() {
  const navigate = useNavigate()
  const [courses, setCourses] = useState([
    { id: 1, name: "Frontend Development", progress: 70 },
    { id: 2, name: "Backend Development", progress: 40 },
  ])

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }

    getCourses()
      .then((data) => {
        if (data.length) setCourses(data)
      })
      .catch(() => {})
  }, [navigate])

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <Sidebar />

      <div
        style={{
          flex: 1,
          padding: "30px",
          backgroundColor: "#f4f7fc",
        }}
      >
        <h1>My Courses</h1>

        <div
          style={{
            marginTop: "30px",
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "20px",
          }}
        >
          {courses.map((course) => (
            <div key={course.id} className="card">
              <h3>{course.name}</h3>
              <p>Progress: {course.progress}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Courses
