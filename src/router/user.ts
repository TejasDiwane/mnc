import express from "express";
const { Router } = express;
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import {z} from "zod";
import {userModel} from "../db";
import userMiddleware from "../middelware/usermiddelware";
import issueRouter from "./issue";

const userRouter = Router();
const user_secret = process.env.USER_SECRET as string;

interface AuthRequest extends Request {
  userId?: string;
}

const profileSchema = z.object({
  username: z.string().min(3).max(30),
  email:z.string().email(),
  contact: z.string().min(10).max(15),
  password:z.string().min(7).max(15)
});

/* ================= SIGNUP ================= */
userRouter.post("/signup", async (req: Request, res: Response) => {
  const { username, email, password, contact } = req.body;
   const result=profileSchema.safeParse({username,email,password,contact});
   if(!result.success){
    res.json({message:"invalid user data"});
    return;
   }
  const found = await userModel.findOne({ email });
  if (found) {
    res.json({
      message: "user already exists signin please",
    });
    return;
  }

  const hashpassword = await bcrypt.hash(password, 3);

  await userModel.create({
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
userRouter.post("/signin", async (req: Request, res: Response) => {
  const { email, password } = req.body;
   const result=profileSchema.safeParse({email,password});
   if(!result.success){
    res.json({message:"invalid user data"});
    return;
   }
  const user = await userModel.findOne({ email });
  if (!user) {
    res.json({
      message: "user not found signup please",
    });
    return;
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    res.json({
      message: "invalid credentials",
    });
    return;
  }

  const token = jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    user_secret,
    { expiresIn: "7d" }
  );

  res.json({ token });
});

/* ================= PROFILE ================= */
userRouter.post(
  "/profile",
  userMiddleware,
  async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    const { username, contact } = req.body;
     const parseResult=profileSchema.safeParse({username,contact});
     if(!parseResult.success){
      res.json({message:"invalid profile data"});
      return;
     }
    await userModel.findByIdAndUpdate(userId, {
      username,
      contact,
    });

    res.json({
      message: "profile updated successfully",
    });
  }
);

userRouter.get(
  "/profile",
  userMiddleware,
  async (req: AuthRequest, res: Response) => {
    const userId = req.userId;

    const user = await userModel
      .findById(userId)
      .select("username email contact role");

    res.json({ user });
  }
);

/* ================= DASHBOARD ================= */
userRouter.get("/dashboard", userMiddleware, async (req: AuthRequest, res: Response) => {
  res.json({ message: "dashboard route" });
});

/* ================= ISSUE ROUTES ================= */
userRouter.use("/issue", issueRouter);

export default userRouter;
