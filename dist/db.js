"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Department = exports.issueModel = exports.adminModel = exports.userModel = void 0;
const mongoose_1 = require("mongoose");
/* ================= USER ================= */
const userSchema = new mongoose_1.Schema({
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
const issueSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});
/* ================= ADMIN ================= */
const adminSchema = new mongoose_1.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
/* ================= DEPARTMENT ================= */
const departmentSchema = new mongoose_1.Schema({
    name: { type: String, required: true, unique: true },
    admin: { type: mongoose_1.Schema.Types.ObjectId, ref: "Admin", required: true },
    issuesHandled: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "Issue" }],
    users: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
});
/* ================= MODELS ================= */
const userModel = (0, mongoose_1.model)("User", userSchema);
exports.userModel = userModel;
const adminModel = (0, mongoose_1.model)("Admin", adminSchema);
exports.adminModel = adminModel;
const issueModel = (0, mongoose_1.model)("Issue", issueSchema);
exports.issueModel = issueModel;
const Department = (0, mongoose_1.model)("Department", departmentSchema);
exports.Department = Department;
