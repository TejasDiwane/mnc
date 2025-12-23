import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const ADMIN_SECRET = process.env.ADMIN_SECRET || "admin_secret_default";

declare global {
  namespace Express {
    interface Request {
      adminId?: string;
    }
  }
}

const adminMiddleware = (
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
    const decoded = jwt.verify(
      token,
      ADMIN_SECRET
    ) as { adminId: string; role?: string };

    req.adminId = decoded.adminId;
    next(); 
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

export default adminMiddleware;