"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const { Router } = express_1.default;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const db_1 = require("../db");
const usermiddelware_1 = __importDefault(require("../middelware/usermiddelware"));
const issue_1 = __importDefault(require("./issue"));
const userRouter = Router();
const user_secret = process.env.USER_SECRET;
/* ================= SIGNUP ================= */
userRouter.post("/signup", async (req, res) => {
    const { username, email, password, contact } = req.body;
    const found = await db_1.userModel.findOne({ email });
    if (found) {
        res.json({
            message: "user already exists signin please",
        });
        return;
    }
    const hashpassword = await bcrypt_1.default.hash(password, 3);
    await db_1.userModel.create({
        username,
        email,
        password: hashpassword,
        contact,
    });
    res.json({
        message: "user created successfully",
    });
});
/* ================= SIGNIN ================= */
userRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body;
    const user = await db_1.userModel.findOne({ email });
    if (!user) {
        res.json({
            message: "user not found signup please",
        });
        return;
    }
    const match = await bcrypt_1.default.compare(password, user.password);
    if (!match) {
        res.json({
            message: "invalid credentials",
        });
        return;
    }
    const token = jsonwebtoken_1.default.sign({
        userId: user._id,
        role: user.role,
    }, user_secret, { expiresIn: "7d" });
    res.json({ token });
});
/* ================= PROFILE ================= */
userRouter.post("/profile", usermiddelware_1.default, async (req, res) => {
    const userId = req.userId;
    const { username, contact } = req.body;
    await db_1.userModel.findByIdAndUpdate(userId, {
        username,
        contact,
    });
    res.json({
        message: "profile updated successfully",
    });
});
userRouter.get("/profile", usermiddelware_1.default, async (req, res) => {
    const userId = req.userId;
    const user = await db_1.userModel
        .findById(userId)
        .select("username email contact role");
    res.json({ user });
});
/* ================= DASHBOARD ================= */
userRouter.get("/dashboard", usermiddelware_1.default, async (req, res) => {
    res.json({ message: "dashboard route" });
});
/* ================= ISSUE ROUTES ================= */
userRouter.use("/issue", issue_1.default);
exports.default = userRouter;
