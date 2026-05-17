import Sidebar from "../components/Sidebar"

function Profile() {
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
        <h1>Student Profile</h1>

        <div
          className="card"
          style={{
            marginTop: "30px",
            maxWidth: "500px",
          }}
        >
          <h3>Name: Daniel Adesola</h3>
          <p>Email: student@citech.com</p>
          <p>Course: Full Stack Development</p>
        </div>
      </div>
    </div>
  )
}

export default Profile