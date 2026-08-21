import mongoose from "mongoose"

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["present", "absent"],
      default: "present",
    },
  },
  { timestamps: true }
)

attendanceSchema.index({ user: 1, course: 1, date: 1 }, { unique: true })

const Attendance = mongoose.model("Attendance", attendanceSchema)

export default Attendance
