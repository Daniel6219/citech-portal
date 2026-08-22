import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import authRoutes from "./routes/authRoutes.js"
import dashboardRoutes from "./routes/dashboardRoutes.js"
import courseRoutes from "./routes/courseRoutes.js"
import assignmentRoutes from "./routes/assignmentRoutes.js"
import attendanceRoutes from "./routes/attendanceRoutes.js"

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

console.log("SERVER BOOT: middleware loaded")

app.get("/", (req, res) => {
  console.log("GET / HIT")
  res.send("CITech Backend Running")
})

// ROUTE REGISTRATION
console.log("SERVER BOOT: registering routes")
app.use("/api/auth", authRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/courses", courseRoutes)
app.use("/api/assignments", assignmentRoutes)
app.use("/api/attendance", attendanceRoutes)

// 404 fallback for any unknown /api route
app.use((req, res) => {
  console.log("ROUTE NOT FOUND:", req.method, req.originalUrl)
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
})

export default app