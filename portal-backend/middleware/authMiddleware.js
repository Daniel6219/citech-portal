import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { demoMode, DEMO_TOKEN, DEMO_USER } from "../utils/demo.js"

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
        console.log("PROTECT: demo token accepted -> demo user mounted on req.user")
        req.user = DEMO_USER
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

    req.user = user
    next()
  } catch {
    console.log("PROTECT: token verification failed")
    return res.status(401).json({ message: "Not authorized, token failed" })
  }
}
