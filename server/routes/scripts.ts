import { Router } from "express";
import { z } from "zod";
import { db } from "../storage";
import { scripts, articles, mediaAssets } from "../db/schema";
import { eq, desc, and } from "drizzle-orm";
import { vertexAI } from "../services/vertexAI";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Generate script schema
const generateScriptSchema = z.object({
  articleId: z.string().uuid(),
  tone: z.enum(["professional", "conversational", "dramatic", "educational"]).optional(),
  duration: z.enum(["short", "medium", "long"]).optional(),
  includeBackstory: z.boolean().default(true),
});

// Generate script from article
router.post("/generate", requireAuth, async (req, res) => {
  try {
    const params = generateScriptSchema.parse(req.body);
    
    // Get article with backstory
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, params.articleId))
      .limit(1);

    if (!article.length) {
      return res.status(404).json({ error: "Article not found" });
    }

    // Generate script using Vertex AI
    const scriptResult = await vertexAI.generateScript({
      article: article[0],
      tone: params.tone,
      duration: params.duration,
      includeBackstory: params.includeBackstory,
    });

    // Save script to database
    const [newScript] = await db
      .insert(scripts)
      .values({
        articleId: params.articleId,
        userId: req.user?.id,
        finalScript: scriptResult.script,
        complianceScore: scriptResult.complianceScore,
        qualityScore: scriptResult.qualityScore,
        geminiPrompt: scriptResult.prompt,
        youtubeCompliance: scriptResult.compliance,
        status: "draft",
      })
      .returning();

    res.json({
      script: newScript,
      message: "Script generated successfully",
    });
  } catch (error) {
    console.error("Error generating script:", error);
    res.status(500).json({ error: "Failed to generate script" });
  }
});

// Check script compliance
router.post("/:id/compliance", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const script = await db
      .select()
      .from(scripts)
      .where(eq(scripts.id, id))
      .limit(1);

    if (!script.length) {
      return res.status(404).json({ error: "Script not found" });
    }

    // Check YouTube compliance
    const complianceResult = await vertexAI.checkYouTubeCompliance(script[0].finalScript);
    
    // Update script with compliance results
    await db
      .update(scripts)
      .set({
        complianceScore: complianceResult.score,
        youtubeCompliance: complianceResult.details,
        updatedAt: new Date(),
      })
      .where(eq(scripts.id, id));

    res.json({
      scriptId: id,
      compliance: complianceResult,
    });
  } catch (error) {
    console.error("Error checking compliance:", error);
    res.status(500).json({ error: "Failed to check compliance" });
  }
});

// Update script
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { finalScript, status } = z.object({
      finalScript: z.string().optional(),
      status: z.enum(["draft", "review", "approved", "published"]).optional(),
    }).parse(req.body);

    const script = await db
      .select()
      .from(scripts)
      .where(and(
        eq(scripts.id, id),
        eq(scripts.userId, req.user!.id)
      ))
      .limit(1);

    if (!script.length) {
      return res.status(404).json({ error: "Script not found" });
    }

    const updates: any = { updatedAt: new Date() };
    if (finalScript) updates.finalScript = finalScript;
    if (status) updates.status = status;
    
    // If script content changed, re-evaluate quality
    if (finalScript) {
      const qualityScore = await vertexAI.evaluateScriptQuality(finalScript);
      updates.qualityScore = qualityScore;
    }

    const [updatedScript] = await db
      .update(scripts)
      .set(updates)
      .where(eq(scripts.id, id))
      .returning();

    res.json({
      script: updatedScript,
      message: "Script updated successfully",
    });
  } catch (error) {
    console.error("Error updating script:", error);
    res.status(500).json({ error: "Failed to update script" });
  }
});

// Get user's scripts
router.get("/", requireAuth, async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = z.object({
      status: z.enum(["draft", "review", "approved", "published"]).optional(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).parse({
      ...req.query,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
    });

    const conditions = [eq(scripts.userId, req.user!.id)];
    if (status) {
      conditions.push(eq(scripts.status, status));
    }

    const userScripts = await db
      .select()
      .from(scripts)
      .where(and(...conditions))
      .orderBy(desc(scripts.createdAt))
      .limit(limit)
      .offset(offset);

    res.json({
      scripts: userScripts,
      pagination: {
        limit,
        offset,
        total: userScripts.length,
      },
    });
  } catch (error) {
    console.error("Error fetching scripts:", error);
    res.status(500).json({ error: "Failed to fetch scripts" });
  }
});

// Get script by ID
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const script = await db
      .select()
      .from(scripts)
      .where(and(
        eq(scripts.id, id),
        eq(scripts.userId, req.user!.id)
      ))
      .limit(1);

    if (!script.length) {
      return res.status(404).json({ error: "Script not found" });
    }

    // Get associated media assets
    const media = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.scriptId, id));

    res.json({
      script: script[0],
      media: media,
    });
  } catch (error) {
    console.error("Error fetching script:", error);
    res.status(500).json({ error: "Failed to fetch script" });
  }
});

export default router;