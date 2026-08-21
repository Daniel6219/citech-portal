import express from "express"
import cors from "cors"
import mongoose from "mongoose"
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

const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI
let DEMO_MODE = process.env.DEMO_MODE === "true"

const isPlaceholderUri = () =>
  !MONGO_URI || MONGO_URI.includes("yourusername") || MONGO_URI.includes("yourpassword")

async function connectDB() {
  if (DEMO_MODE) {
    console.log("DEMO MODE ON: skipping MongoDB connection (portal works without Mongo)")
    return
  }

  if (isPlaceholderUri()) {
    console.log("⚠  MONGO_URI is a placeholder or missing. Falling back to DEMO MODE.")
    DEMO_MODE = true
    process.env.DEMO_MODE = "true"
    return
  }

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    console.log("MongoDB Connected")
  } catch (err) {
    console.log("MongoDB connection error:", err.code || err.name, "-", err.message)
    console.log("⚠  MongoDB unavailable. Falling back to DEMO MODE — portal stays UP.")
    DEMO_MODE = true
    process.env.DEMO_MODE = "true"
  }
}

connectDB()

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (mode: ${DEMO_MODE ? "DEMO" : "LIVE"})`)
})
