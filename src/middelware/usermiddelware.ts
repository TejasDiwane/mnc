import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const USER_SECRET = process.env.USER_SECRET || "user_secret_default";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const userMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, USER_SECRET) as {
      userId: string;
      role?: string;
    };
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

export default userMiddleware;