"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const { Router } = express_1.default;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../db");
const adminmiddelware_1 = __importDefault(require("../middelware/adminmiddelware"));
const issue_1 = __importDefault(require("./issue"));
const adminRouter = Router();
/* ================= SIGNIN ================= */
adminRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body;
    // ✅ Mongoose query (NOT sequelize-style)
    const admin = await db_1.adminModel.findOne({ email });
    if (!admin) {
        res.json({
            message: "admin not found signup please",
        });
        return;
    }
    // ⚠️ You should hash passwords later (bcrypt)
    if (admin.password !== password) {
        res.json({
            message: "invalid credentials",
        });
        return;
    }
    const token = jsonwebtoken_1.default.sign({
        adminId: admin._id,
        role: "admin",
    }, process.env.ADMIN_SECRET, { expiresIn: "7d" });
    res.json({ token });
});
/* ================= PROFILE UPDATE ================= */
adminRouter.post("/profile", adminmiddelware_1.default, async (req, res) => {
    const adminId = req.adminId;
    const { username } = req.body;
    await db_1.adminModel.findByIdAndUpdate(adminId, {
        username,
    });
    res.json({
        message: "profile updated successfully",
    });
});
/* ================= PROFILE GET ================= */
adminRouter.get("/profile", adminmiddelware_1.default, async (req, res) => {
    const adminId = req.adminId;
    const admin = await db_1.adminModel
        .findById(adminId)
        .select("username email");
    res.json({ admin });
});
/* ================= DASHBOARD ================= */
adminRouter.get("/dashboard", adminmiddelware_1.default, async (_req, res) => {
    res.json({ message: "admin dashboard" });
});
/* ================= ISSUE ROUTES ================= */
adminRouter.use("/issue", issue_1.default);
exports.default = adminRouter;
