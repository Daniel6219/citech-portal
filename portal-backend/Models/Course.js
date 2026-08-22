import mongoose from "mongoose"

const scheduleSlotSchema = new mongoose.Schema({
  day: { type: String, enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
})

const lecturerRefSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  id: { type: String, default: "" },
  name: { type: String, default: "" },
  email: { type: String, default: "" },
})

const enrolledStudentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  id: { type: String, default: "" },
  name: { type: String, default: "" },
  email: { type: String, default: "" },
})

const courseSchema = new mongoose.Schema(
  {
    // Legacy fields kept so the existing Dashboard / assignment flows keep working.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, default: "" },
    shortName: { type: String, default: "" },
    instructor: { type: String, default: "" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    color: { type: String, default: "#6366f1" },
    isActive: { type: Boolean, default: true },

    // New canonical course fields.
    code: { type: String, required: true, uppercase: true, trim: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    creditUnits: { type: Number, default: 3, min: 1, max: 12 },
    semester: {
      type: String,
      enum: ["First", "Second"],
      default: "First",
    },
    academicSession: { type: String, default: "" },
    lecturer: { type: lecturerRefSchema, default: () => ({}) },
    schedule: { type: [scheduleSlotSchema], default: [] },
    venue: { type: String, default: "" },
    enrollmentStatus: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    enrolledStudents: { type: [enrolledStudentSchema], default: [] },
  },
  { timestamps: true }
)

const Course = mongoose.model("Course", courseSchema)

export default Course
