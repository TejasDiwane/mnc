"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const { Router } = express_1.default;
const db_1 = require("../db");
const usermiddelware_1 = __importDefault(require("../middelware/usermiddelware"));
const adminmiddelware_1 = __importDefault(require("../middelware/adminmiddelware"));
const issueRouter = Router();
/* ================= CREATE ISSUE (USER) ================= */
issueRouter.post("/", usermiddelware_1.default, async (req, res) => {
    const userId = req.userId;
    const { category, description, photoUrl, location } = req.body;
    const newIssue = await db_1.issueModel.create({
        category,
        description,
        photoUrl,
        location,
        reportedBy: userId,
    });
    res.json({
        message: "issue reported successfully",
        issue: newIssue,
    });
});
/* ================= USER'S ISSUES ================= */
issueRouter.get("/my", usermiddelware_1.default, async (req, res) => {
    const userId = req.userId;
    const issues = await db_1.issueModel.find({ reportedBy: userId });
    res.json({ issues });
});
/* ================= ALL ISSUES (ADMIN) ================= */
issueRouter.get("/", adminmiddelware_1.default, async (_req, res) => {
    const issues = await db_1.issueModel
        .find()
        .populate("reportedBy", "username contact email");
    res.json({ issues });
});
/* ================= UPDATE ISSUE STATUS (ADMIN) ================= */
issueRouter.put("/:id/status", adminmiddelware_1.default, async (req, res) => {
    const issueId = req.params.id;
    const { status } = req.body;
    await db_1.issueModel.findByIdAndUpdate(issueId, { status });
    res.json({
        message: "issue status updated successfully",
    });
});
/* ================= ISSUE BY ID (ADMIN) ================= */
issueRouter.get("/:id", adminmiddelware_1.default, async (req, res) => {
    const issueId = req.params.id;
    const issue = await db_1.issueModel
        .findById(issueId)
        .populate("reportedBy", "username contact email");
    res.json({ issue });
});
/* ================= ISSUE BY CATEGORY (ADMIN) ================= */
issueRouter.get("/category/:category", adminmiddelware_1.default, async (req, res) => {
    const category = req.params.category;
    const issues = await db_1.issueModel
        .find({ category })
        .populate("reportedBy", "username contact email");
    res.json({ issues });
});
exports.default = issueRouter;
