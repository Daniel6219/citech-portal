import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["assignment", "grade", "schedule", "announcement"],
      default: "announcement",
    },
    unread: { type: Boolean, default: true },
  },
  { timestamps: true }
)

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    name: { type: String, default: "" },
    role: {
      type: String,
      enum: ["student", "lecturer", "admin"],
      default: "student",
    },
    program: { type: String, default: "" },
    studentId: { type: String, default: "" },
    semester: { type: String, default: "" },
    avatar: { type: String, default: "" },
    notifications: [notificationSchema],
  },
  { timestamps: true }
)

const User = mongoose.model("User", userSchema)

export default User
