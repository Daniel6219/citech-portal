import Assignment from "../models/Assignment.js"
import { formatDueDate } from "../utils/formatters.js"
import { demoMode, DEMO_ASSIGNMENTS } from "../utils/demo.js"

export const getAssignments = async (req, res) => {
  console.log("GET /api/assignments HIT")
  try {
    if (demoMode()) {
      console.log("ASSIGNMENTS: serving demo data")
      return res.json(DEMO_ASSIGNMENTS)
    }

    const assignments = await Assignment.find({ user: req.user._id })
      .populate("course", "name")
      .sort({ dueDate: 1 })

    res.json(
      assignments.map((assignment) => ({
        id: assignment._id,
        title: assignment.title,
        course: assignment.course?.name || "",
        dueDate: formatDueDate(assignment.dueDate),
        status: assignment.status,
        priority: assignment.priority,
      }))
    )
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getAssignmentById = async (req, res) => {
  console.log("GET /api/assignments/:id HIT, id:", req.params.id)
  try {
    if (demoMode()) {
      const assignment = DEMO_ASSIGNMENTS.find((a) => a.id === req.params.id)
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" })
      }
      return res.json(assignment)
    }

    const assignment = await Assignment.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("course", "name")

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" })
    }

    res.json({
      id: assignment._id,
      title: assignment.title,
      course: assignment.course?.name || "",
      dueDate: formatDueDate(assignment.dueDate),
      status: assignment.status,
      priority: assignment.priority,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createAssignment = async (req, res) => {
  console.log("POST /api/assignments HIT")
  console.log(req.body)
  try {
    if (demoMode()) {
      return res.status(201).json({
        id: `demo-assignment-${Date.now()}`,
        ...req.body,
        dueDate: req.body.dueDate || "TBD",
        status: req.body.status || "pending",
        priority: req.body.priority || "medium",
      })
    }

    const assignment = await Assignment.create({
      ...req.body,
      user: req.user._id,
    })

    res.status(201).json(assignment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateAssignment = async (req, res) => {
  console.log("PATCH /api/assignments/:id HIT, id:", req.params.id)
  console.log(req.body)
  try {
    if (demoMode()) {
      const assignment = DEMO_ASSIGNMENTS.find((a) => a.id === req.params.id)
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" })
      }
      return res.json({ ...assignment, ...req.body })
    }

    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    ).populate("course", "name")

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" })
    }

    res.json({
      id: assignment._id,
      title: assignment.title,
      course: assignment.course?.name || "",
      dueDate: formatDueDate(assignment.dueDate),
      status: assignment.status,
      priority: assignment.priority,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
