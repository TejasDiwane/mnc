import express from "express";
const { Router } = express;
import type { Request, Response } from "express";
import {z} from "zod";
import {issueModel } from "../db";
import userMiddleware from "../middelware/usermiddelware";
import adminMiddleware from "../middelware/adminmiddelware";
import { ca } from "zod/v4/locales";

const issueRouter = Router();

interface UserAuthRequest extends Request {
  userId?: string;
}

interface AdminAuthRequest extends Request {
  adminId?: string;
}
 
const issueSchema=z.object({
  category:z.string().min(1).max(30),
  description:z.string().min(1).max(500),
  photoUrl:z.string().url(),
  location:z.string().min(5).max(100)
})
/* ================= CREATE ISSUE (USER) ================= */
issueRouter.post(
  "/",
  userMiddleware,
  async (req: UserAuthRequest, res: Response) => {
    const userId = req.userId;
    const { category, description, photoUrl, location } = req.body;
      const result=issueSchema.safeParse({category,description,photoUrl,location});
    if(!result.success){    
      res.json({message:"invalid issue data"});
      return;
    }
    const newIssue = await issueModel.create({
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
  }
);

/* ================= USER'S ISSUES ================= */
issueRouter.get(
  "/my",
  userMiddleware,
  async (req: UserAuthRequest, res: Response) => {
    const userId = req.userId;

    const issues = await issueModel.find({ reportedBy: userId });

    res.json({ issues });
  }
);

/* ================= ALL ISSUES (ADMIN) ================= */
issueRouter.get(
  "/",
  adminMiddleware,
  async (_req: AdminAuthRequest, res: Response) => {
    const issues = await issueModel
      .find()
      .populate("reportedBy", "username contact email");

    res.json({ issues });
  }
);

/* ================= UPDATE ISSUE STATUS (ADMIN) ================= */
issueRouter.put(
  "/:id/status",
  adminMiddleware,
  async (req: AdminAuthRequest, res: Response) => {
    const issueId = req.params.id;
    const { status } = req.body;

    await issueModel.findByIdAndUpdate(issueId, { status });

    res.json({
      message: "issue status updated successfully",
    });
  }
);

/* ================= ISSUE BY ID (ADMIN) ================= */
issueRouter.get(
  "/:id",
  adminMiddleware,
  async (req: AdminAuthRequest, res: Response) => {
    const issueId = req.params.id;

    const issue = await issueModel
      .findById(issueId)
      .populate("reportedBy", "username contact email");

    res.json({ issue });
  }
);

/* ================= ISSUE BY CATEGORY (ADMIN) ================= */
issueRouter.get(
  "/category/:category",
  adminMiddleware,
  async (req: AdminAuthRequest, res: Response) => {
    const category = req.params.category;

    const issues = await issueModel
      .find({ category })
      .populate("reportedBy", "username contact email");

    res.json({ issues });
  }
);

export default issueRouter;
