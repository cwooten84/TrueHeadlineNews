import type { Express } from "express";
import { createServer, type Server } from "http";
import { Router } from "express";
import { db } from "./storage";
import { eq } from "drizzle-orm";
import { users } from "./db/schema";
import { insertUserSchema } from "../shared/schema";
import bcrypt from "bcryptjs";
import newsRoutes from "./routes/news";
import scriptsRoutes from "./routes/scripts";
import mediaRoutes from "./routes/media";

const router = Router();

// Auth routes
router.post("/api/register", async (req, res) => {
  try {
    const { username, password } = insertUserSchema.parse(req.body);
    
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    
    if (existingUser.length > 0) {
      return res.status(400).json({ error: "Username already exists" });
    }
    
    // Hash password and create user
    const hashedPassword = await bcrypt.hash(password, 10);
    const [newUser] = await db
      .insert(users)
      .values({ username, password: hashedPassword })
      .returning({ id: users.id, username: users.username });
    
    req.session.userId = newUser.id;
    res.json({ message: "User created successfully", user: newUser });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400).json({ error: "Invalid registration data" });
  }
});

router.post("/api/login", async (req, res) => {
  try {
    const { username, password } = insertUserSchema.parse(req.body);
    
    // Find user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    req.session.userId = user.id;
    res.json({ 
      message: "Login successful", 
      user: { id: user.id, username: user.username }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(400).json({ error: "Invalid login data" });
  }
});

router.post("/api/logout", (req, res) => {
  req.session.destroy((err: any) => {
    if (err) {
      return res.status(500).json({ error: "Could not log out" });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Logout successful" });
  });
});

router.get("/api/user", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  try {
    const [user] = await db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Could not get user" });
  }
});

// Mount feature routes
router.use("/api/news", newsRoutes);
router.use("/api/scripts", scriptsRoutes);
router.use("/api/media", mediaRoutes);

export async function registerRoutes(app: Express): Promise<Server> {
  // Install bcryptjs if not present
  try {
    require("bcryptjs");
  } catch {
    console.warn("bcryptjs not found, password hashing will not work");
  }

  // Mount all routes
  app.use(router);

  const httpServer = createServer(app);

  return httpServer;
}
