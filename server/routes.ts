import type { Express } from "express";
import { createServer, type Server } from "http";
import { Router } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { db } from "./storage";
import { eq } from "drizzle-orm";
import { users } from "./db/schema";
import { insertUserSchema } from "../shared/schema";
import { env } from "./config/env";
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
    
    (req.session as any).userId = newUser.id;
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
    
    (req.session as any).userId = user.id;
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
  if (!(req.session as any).userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  try {
    const [user] = await db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(eq(users.id, (req.session as any).userId))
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

// Test Gemini API endpoint
router.post("/api/test-gemini", async (req, res) => {
  if (!env.GEMINI_API_KEY) {
    return res.status(400).json({ 
      success: false, 
      error: "Gemini API key not configured",
      message: "Please add a valid GEMINI_API_KEY to your environment variables"
    });
  }

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = "Hello! Please respond with a brief confirmation that the Gemini API is working.";
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    res.json({ 
      success: true, 
      message: "Gemini API is working!", 
      response: text,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Gemini test error:", error);
    res.json({ 
      success: false, 
      error: "Failed to connect to Gemini API - please check your API key",
      details: error instanceof Error ? error.message : "Unknown error",
      suggestion: "Visit aistudio.google.com to verify your API key is active and has proper permissions"
    });
  }
});

// Mount feature routes
router.use("/api/news", newsRoutes);
router.use("/api/scripts", scriptsRoutes);
router.use("/api/media", mediaRoutes);

export async function registerRoutes(app: Express): Promise<Server> {
  // bcryptjs is already imported at the top of the file
  console.log("bcryptjs loaded successfully");

  // Configure session store
  const PgSession = connectPgSimple(session);
  
  // Session middleware
  app.use(session({
    store: new PgSession({
      conString: env.DATABASE_URL,
      tableName: 'session', // Table name for session storage
      createTableIfMissing: true, // Auto-create session table
    }),
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }));

  // Mount all routes
  app.use(router);

  const httpServer = createServer(app);

  return httpServer;
}
