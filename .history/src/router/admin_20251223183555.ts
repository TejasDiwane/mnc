import express from "express";
const { Router } = express;
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

import {adminModel } from "../db";
import adminMiddleware from "../middelware/adminmiddelware";
import issueRouter from "./issue";

const adminRouter = Router();

interface AdminAuthRequest extends Request {
  adminId?: string;
}

/* ================= SIGNIN ================= */
adminRouter.post("/signin", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // ✅ Mongoose query (NOT sequelize-style)
  const admin = await adminModel.findOne({ email });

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

  const token = jwt.sign(
    {
      adminId: admin._id,
      role: "admin",
    },
    process.env.ADMIN_SECRET as string,
    { expiresIn: "7d" }
  );

  res.json({ token });
});

/* ================= PROFILE UPDATE ================= */
adminRouter.post(
  "/profile",
  adminMiddleware,
  async (req: AdminAuthRequest, res: Response) => {
    const adminId = req.adminId;
    const { username } = req.body;

    await adminModel.findByIdAndUpdate(adminId, {
      username,
    });

    res.json({
      message: "profile updated successfully",
    });
  }
);

/* ================= PROFILE GET ================= */
adminRouter.get(
  "/profile",
  adminMiddleware,
  async (req: AdminAuthRequest, res: Response) => {
    const adminId = req.adminId;

    const admin = await adminModel
      .findById(adminId)
      .select("username email");

    res.json({ admin });
  }
);

/* ================= DASHBOARD ================= */
adminRouter.get(
  "/dashboard",
  adminMiddleware,
  async (_req: AdminAuthRequest, res: Response) => {
    res.json({ message: "admin dashboard" });
  }
);

/* ================= ISSUE ROUTES ================= */
adminRouter.use("/issue", issueRouter);

export default adminRouter;
