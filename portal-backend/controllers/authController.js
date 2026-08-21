import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { demoMode, DEMO_TOKEN, DEMO_USER } from "../utils/demo.js"

export const registerUser = async (req, res) => {
  console.log("REGISTER HIT")
  console.log(req.body)
  try {
    if (demoMode()) {
      return res.status(201).json({
        message: "DEMO MODE active — registration is simulated",
        user: { id: DEMO_USER.id, name: DEMO_USER.name, email: DEMO_USER.email },
      })
    }

    const { email, password, name, program, studentId, semester } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const avatar =
      name
        ?.split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "ST"

    const user = await User.create({
      email,
      password: hashedPassword,
      name: name || "",
      program: program || "",
      studentId: studentId || "",
      semester: semester || "",
      avatar,
    })

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const loginUser = async (req, res) => {
  console.log("LOGIN HIT")
  console.log(req.body)
  try {
    const { email, password } = req.body || {}

    if (demoMode()) {
      console.log("LOGIN: DEMO MODE")
      if (email === DEMO_USER.email && password === DEMO_USER.password) {
        console.log("LOGIN: demo credentials valid -> issuing demo token")
        return res.json({
          token: DEMO_TOKEN,
          user: {
            id: DEMO_USER.id,
            name: DEMO_USER.name,
            email: DEMO_USER.email,
          },
        })
      }
      console.log("LOGIN: invalid demo credentials")
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    })

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    console.log("LOGIN ERROR:", error)
    res.status(500).json({ message: error.message })
  }
}

export const getProfile = async (req, res) => {
  console.log("GET /api/auth/profile HIT")
  console.log("auth user:", req.user)

  if (demoMode()) {
    return res.json({
      id: DEMO_USER.id,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      program: DEMO_USER.program,
      studentId: DEMO_USER.studentId,
      semester: DEMO_USER.semester,
      avatar: DEMO_USER.avatar,
    })
  }

  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    program: req.user.program,
    studentId: req.user.studentId,
    semester: req.user.semester,
    avatar: req.user.avatar,
  })
}