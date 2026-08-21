import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import { getAssignments, getToken } from "../utils/api"

function Assignments() {
  const navigate = useNavigate()
  const [assignments, setAssignments] = useState([
    { id: 1, title: "React Dashboard UI", dueDate: "Monday" },
    { id: 2, title: "Node.js API Task", dueDate: "Wednesday" },
  ])

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }

    getAssignments()
      .then((data) => {
        if (data.length) setAssignments(data)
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
        <h1>Assignments</h1>

        <div
          style={{
            marginTop: "30px",
          }}
        >
          {assignments.map((assignment) => (
            <div key={assignment.id} className="card">
              <h3>{assignment.title}</h3>
              <p>Due Date: {assignment.dueDate}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Assignments
