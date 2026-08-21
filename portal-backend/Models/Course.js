import mongoose from "mongoose"

const courseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    instructor: { type: String, default: "" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    color: { type: String, default: "#6366f1" },
    schedule: {
      time: { type: String, default: "" },
      room: { type: String, default: "" },
      type: {
        type: String,
        enum: ["lecture", "lab", "seminar"],
        default: "lecture",
      },
      dayOfWeek: { type: Number, min: 0, max: 6 },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

const Course = mongoose.model("Course", courseSchema)

export default Course
