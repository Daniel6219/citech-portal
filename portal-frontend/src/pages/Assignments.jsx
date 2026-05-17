import Sidebar from "../components/Sidebar"

function Assignments() {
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
          <div className="card">
            <h3>React Dashboard UI</h3>
            <p>Due Date: Monday</p>
          </div>

          <div className="card">
            <h3>Node.js API Task</h3>
            <p>Due Date: Wednesday</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Assignments