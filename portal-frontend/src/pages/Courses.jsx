import Sidebar from "../components/Sidebar"

function Courses() {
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
          <div className="card">
            <h3>Frontend Development</h3>
            <p>Progress: 70%</p>
          </div>

          <div className="card">
            <h3>Backend Development</h3>
            <p>Progress: 40%</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Courses