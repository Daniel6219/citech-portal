import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { login, setToken, saveUser } from "../utils/api"

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError("")
    setLoading(true)

    try {
      const data = await login(email, password)
      setToken(data.token)
      if (data.user) saveUser(data.user)
      navigate("/dashboard")
    } catch (err) {
      setError(err.message || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #0a3d62 0%, #1e90ff 140%)",
      }}
    >
      <div
        style={{
          width: 420,
          padding: "40px",
          backgroundColor: "#fff",
          borderRadius: "18px",
          boxShadow: "0 4px 16px rgba(10,61,98,0.12), 0 8px 32px rgba(10,61,98,0.1)",
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: 8, fontSize: 24 }}>
          CITech Student Portal
        </h1>
        <p style={{ textAlign: "center", marginBottom: 24, color: "#64748b", fontSize: 14 }}>
          Sign in with your institutional credentials
        </p>

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: 14,
            marginBottom: 16,
            borderRadius: 10,
            border: "1px solid #cbd5e1",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: 14,
            marginBottom: 16,
            borderRadius: 10,
            border: "1px solid #cbd5e1",
          }}
        />

        {error && (
          <p style={{ color: "#dc2626", marginBottom: 14, fontSize: 14 }}>
            {error}
          </p>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            backgroundColor: loading ? "#0a3d62" : "#1e90ff",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: 16,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p style={{ marginTop: 18, textAlign: "center", fontSize: 13, color: "#94a3b8" }}>
          Demo (password 123456): admin@citech.com · lecturer@citech.com · student@citech.com
        </p>
      </div>
    </div>
  )
}

export default Login
