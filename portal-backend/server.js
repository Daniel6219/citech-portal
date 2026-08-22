import mongoose from "mongoose"
import dotenv from "dotenv"
import { pathToFileURL } from "node:url"
import app from "./app.js"

dotenv.config()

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

// Only auto-connect and listen when launched directly (not when imported in tests).
const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMainModule) {
  connectDB()
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (mode: ${DEMO_MODE ? "DEMO" : "LIVE"})`)
  })
}

export { app, connectDB }
