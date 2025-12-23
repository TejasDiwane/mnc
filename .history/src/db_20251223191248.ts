import { Schema, model } from "mongoose";

/* ================= USER ================= */
const userSchema = new Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  contact: { type: String, required: true },
  role: {
    type: String,
    enum: ["user", "admin", "staff"],
    default: "user",
  },
});

/* ================= ISSUE ================= */
const issueSchema = new Schema({
  category: {
    type: String,
    enum: [
      "sanitation",
      "road",
      "water",
      "electricity",
      "other",
      "pothole",
      "garbage",
      "drainage",
      "streetlight",
    ],
    default: "other",
    required: true,
  },
  description: { type: String },
  photoUrl: { type: String, required: true },
  location: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "in-progress", "resolved"],
    default: "pending",
  },
  reportedBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/* ================= ADMIN ================= */
const adminSchema = new Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

/* ================= DEPARTMENT ================= */
const departmentSchema = new Schema({
  name: { type: String, required: true, unique: true },
  admin: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
  issuesHandled: [{ type: Schema.Types.ObjectId, ref: "Issue" }],
  users: [{ type: Schema.Types.ObjectId, ref: "User" }],
});

/* ================= MODELS ================= */
const userModel = model("User", userSchema);
const adminModel = model("Admin", adminSchema);
const issueModel = model("Issue", issueSchema);
const Department = model("Department", departmentSchema);

/* ================= EXPORTS ================= */
export { userModel, adminModel, issueModel, Department };