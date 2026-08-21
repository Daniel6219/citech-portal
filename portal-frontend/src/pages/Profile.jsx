import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import { getProfile, getToken } from "../utils/api"

function Profile() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState({
    name: "Daniel Adesola",
    email: "student@citech.com",
    program: "Full Stack Development",
  })

  useEffect(() => {
    if (!getToken()) {
      navigate("/")
      return
    }

    getProfile()
      .then((data) => setProfile(data))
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
        <h1>Student Profile</h1>

        <div
          className="card"
          style={{
            marginTop: "30px",
            maxWidth: "500px",
          }}
        >
          <h3>Name: {profile.name}</h3>
          <p>Email: {profile.email}</p>
          <p>Course: {profile.program}</p>
        </div>
      </div>
    </div>
  )
}

export default Profile
