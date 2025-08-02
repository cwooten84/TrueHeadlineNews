import { Request, Response, NextFunction } from "express";
import { db } from "../storage";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
        role: string | null;
      };
      session: any; // Temporary fix for session typing
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    // Check if user is authenticated via session
    if (!req.session?.userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    // Get user from database
    const user = await db
      .select({
        id: users.id,
        username: users.username,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (!user.length) {
      return res.status(401).json({ error: "Invalid session" });
    }

    // Attach user to request
    req.user = user[0];
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    // First check if authenticated
    if (!req.session?.userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    // Get user from database
    const user = await db
      .select({
        id: users.id,
        username: users.username,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (!user.length) {
      return res.status(401).json({ error: "Invalid session" });
    }

    // Check if user is admin
    if (user[0].role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    // Attach user to request
    req.user = user[0];
    next();
  } catch (error) {
    console.error("Admin auth middleware error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
}