import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { demoMode, DEMO_TOKEN, getDemoUser } from "../utils/demo.js"

export const protect = async (req, res, next) => {
  console.log("PROTECT MIDDLEWARE HIT")
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith("Bearer ")) {
      console.log("PROTECT: no Bearer token supplied")
      return res.status(401).json({ message: "Not authorized, no token" })
    }

    const token = authHeader.split(" ")[1]

    if (demoMode()) {
      console.log("PROTECT: DEMO MODE")
      if (token === DEMO_TOKEN) {
        const user = getDemoUser()
        console.log(`PROTECT: demo token accepted -> demo user mounted on req.user (${user.email}, role: ${user.role})`)
        req.user = user
        return next()
      }
      console.log("PROTECT: invalid demo token:", token)
      return res.status(401).json({ message: "Not authorized, invalid demo token" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select("-password")

    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found" })
    }

    // Legacy users without an explicit role default to "student".
    if (!user.role) user.role = "student"

    req.user = user
    next()
  } catch {
    console.log("PROTECT: token verification failed")
    return res.status(401).json({ message: "Not authorized, token failed" })
  }
}

/**
 * Role-based authorization guard. Must be used after `protect`.
 * Usage: router.post("/", protect, authorize("admin", "lecturer"), handler)
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized, no token" })
  }
  if (!roles.includes(req.user.role)) {
    console.log(`AUTHORIZE: ${req.user.role} tried to access a ${roles.join("/")} route`)
    return res.status(403).json({
      message: `Forbidden: ${req.user.role} role cannot perform this action`,
    })
  }
  next()
}
