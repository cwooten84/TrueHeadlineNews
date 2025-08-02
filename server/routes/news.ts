import { Router } from "express";
import { z } from "zod";
import { db } from "../storage";
import { headlines, articles, newsSources } from "../db/schema";
import { eq, desc, gte, and, inArray } from "drizzle-orm";
import { newsAggregator } from "../services/newsAggregator";
import { vertexAI } from "../services/vertexAI";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Search headlines schema
const searchHeadlinesSchema = z.object({
  query: z.string().optional(),
  categories: z.array(z.string()).optional(),
  sources: z.array(z.string()).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  minTrendScore: z.number().min(0).max(10).optional(),
  dateFrom: z.string().datetime().optional(),
});

// Get headlines with search and filters
router.get("/headlines", requireAuth, async (req, res) => {
  try {
    const params = searchHeadlinesSchema.parse({
      ...req.query,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
      minTrendScore: req.query.minTrendScore ? parseInt(req.query.minTrendScore as string) : undefined,
      categories: req.query.categories ? (req.query.categories as string).split(",") : undefined,
      sources: req.query.sources ? (req.query.sources as string).split(",") : undefined,
    });

    // Build query conditions
    const conditions = [];
    if (params.minTrendScore !== undefined) {
      conditions.push(gte(headlines.trendScore, params.minTrendScore));
    }
    if (params.dateFrom) {
      conditions.push(gte(headlines.publishedAt, new Date(params.dateFrom)));
    }
    if (params.categories && params.categories.length > 0) {
      conditions.push(inArray(headlines.category, params.categories));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select()
      .from(headlines)
      .where(whereClause)
      .orderBy(desc(headlines.trendScore), desc(headlines.publishedAt))
      .limit(params.limit)
      .offset(params.offset);

    res.json({
      headlines: results,
      pagination: {
        limit: params.limit,
        offset: params.offset,
        total: results.length,
      },
    });
  } catch (error) {
    console.error("Error fetching headlines:", error);
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid request" });
  }
});

// Grade headline trend score
router.post("/headlines/:id/grade", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const headline = await db
      .select()
      .from(headlines)
      .where(eq(headlines.id, id))
      .limit(1);

    if (!headline.length) {
      return res.status(404).json({ error: "Headline not found" });
    }

    // Use Vertex AI to analyze trend potential
    const trendScore = await vertexAI.analyzeTrendScore(headline[0]);
    
    // Update headline with new score
    await db
      .update(headlines)
      .set({ 
        trendScore,
        updatedAt: new Date(),
      })
      .where(eq(headlines.id, id));

    res.json({ 
      headlineId: id,
      trendScore,
      message: "Trend score updated successfully" 
    });
  } catch (error) {
    console.error("Error grading headline:", error);
    res.status(500).json({ error: "Failed to grade headline" });
  }
});

// Collect full articles
router.post("/articles/collect", requireAuth, async (req, res) => {
  try {
    const { headlineIds } = z.object({
      headlineIds: z.array(z.string().uuid()),
    }).parse(req.body);

    const collectedArticles = await newsAggregator.collectArticles(headlineIds);
    
    res.json({
      collected: collectedArticles.length,
      articles: collectedArticles,
    });
  } catch (error) {
    console.error("Error collecting articles:", error);
    res.status(500).json({ error: "Failed to collect articles" });
  }
});

// Fact check article
router.post("/articles/:id/fact-check", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id))
      .limit(1);

    if (!article.length) {
      return res.status(404).json({ error: "Article not found" });
    }

    // Run fact checking
    const factCheckResult = await vertexAI.factCheckArticle(article[0]);
    
    // Update article with fact check results
    await db
      .update(articles)
      .set({
        factScore: factCheckResult.score,
        factCheckStatus: factCheckResult.status,
        factCheckDetails: factCheckResult.details,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, id));

    res.json({
      articleId: id,
      factCheck: factCheckResult,
    });
  } catch (error) {
    console.error("Error fact checking article:", error);
    res.status(500).json({ error: "Failed to fact check article" });
  }
});

// Get news sources
router.get("/sources", requireAuth, async (req, res) => {
  try {
    const sources = await db
      .select()
      .from(newsSources)
      .where(eq(newsSources.isActive, true))
      .orderBy(desc(newsSources.trustScore));

    res.json({ sources });
  } catch (error) {
    console.error("Error fetching sources:", error);
    res.status(500).json({ error: "Failed to fetch news sources" });
  }
});

// Trigger news aggregation
router.post("/aggregate", requireAuth, async (req, res) => {
  try {
    const { searchTerms, sources } = z.object({
      searchTerms: z.array(z.string()).optional(),
      sources: z.array(z.string().uuid()).optional(),
    }).parse(req.body);

    // Queue aggregation job
    const jobId = await newsAggregator.queueAggregation({
      searchTerms,
      sources,
      userId: req.user?.id,
    });

    res.json({
      message: "News aggregation job queued",
      jobId,
    });
  } catch (error) {
    console.error("Error queuing aggregation:", error);
    res.status(500).json({ error: "Failed to queue news aggregation" });
  }
});

export default router;