import axios from "axios";
import * as cheerio from "cheerio";
import Bull from "bull";
import { db } from "../storage";
import { headlines, articles, newsSources, processingQueue } from "../db/schema";
import { env, isServiceConfigured } from "../config/env";
import { eq, inArray } from "drizzle-orm";

// Queue for processing news aggregation jobs - only if Redis is configured
const newsQueue = env.REDIS_URL ? new Bull("news-aggregation", env.REDIS_URL) : null;

interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: Array<{
    source: { id: string | null; name: string };
    author: string | null;
    title: string;
    description: string | null;
    url: string;
    urlToImage: string | null;
    publishedAt: string;
    content: string | null;
  }>;
}

interface GNewsApiResponse {
  totalArticles: number;
  articles: Array<{
    title: string;
    description: string;
    content: string;
    url: string;
    image: string;
    publishedAt: string;
    source: {
      name: string;
      url: string;
    };
  }>;
}

class NewsAggregator {
  constructor() {
    if (newsQueue) {
      this.setupQueueProcessors();
    }
  }

  private setupQueueProcessors() {
    if (!newsQueue) return;
    
    newsQueue.process("aggregate", env.QUEUE_CONCURRENCY, async (job) => {
      const { searchTerms, sources, userId } = job.data;
      
      try {
        // Update job status
        await this.updateJobStatus(job.id.toString(), "processing");
        
        // Aggregate from multiple sources
        const results = await Promise.allSettled([
          isServiceConfigured.newsApi() && this.fetchFromNewsAPI(searchTerms),
          isServiceConfigured.gNews() && this.fetchFromGNews(searchTerms),
          // Add more news sources as needed
        ]);

        // Process and store results
        const allHeadlines = [];
        for (const result of results) {
          if (result.status === "fulfilled" && result.value) {
            allHeadlines.push(...result.value);
          }
        }

        // Store headlines in database
        const storedHeadlines = await this.storeHeadlines(allHeadlines);
        
        // Update job status
        await this.updateJobStatus(job.id.toString(), "completed", {
          headlinesFound: storedHeadlines.length,
        });

        return {
          success: true,
          headlinesFound: storedHeadlines.length,
        };
      } catch (error) {
        await this.updateJobStatus(job.id.toString(), "failed", null, error);
        throw error;
      }
    });

    newsQueue?.process("collect-articles", env.QUEUE_CONCURRENCY, async (job) => {
      const { headlineIds } = job.data;
      
      try {
        await this.updateJobStatus(job.id.toString(), "processing");
        
        const collectedArticles = [];
        for (const headlineId of headlineIds) {
          const article = await this.collectArticle(headlineId);
          if (article) {
            collectedArticles.push(article);
          }
        }

        await this.updateJobStatus(job.id.toString(), "completed", {
          articlesCollected: collectedArticles.length,
        });

        return {
          success: true,
          articlesCollected: collectedArticles.length,
        };
      } catch (error) {
        await this.updateJobStatus(job.id.toString(), "failed", null, error);
        throw error;
      }
    });
  }

  async queueAggregation(data: {
    searchTerms?: string[];
    sources?: string[];
    userId?: string;
  }): Promise<string> {
    const jobId = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    
    if (newsQueue) {
      const job = await newsQueue.add("aggregate", data, {
        attempts: env.QUEUE_MAX_RETRIES,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
      });

      // Store job in database
      await db.insert(processingQueue).values({
        jobType: "news-aggregation",
        status: "queued",
        payload: data,
        scheduledFor: new Date(),
      });

      return job.id.toString();
    } else {
      // Process immediately without queue
      try {
        await this.processAggregationSync(data);
        return jobId;
      } catch (error) {
        console.error("Direct aggregation failed:", error);
        throw error;
      }
    }
  }

  private async processAggregationSync(data: {
    searchTerms?: string[];
    sources?: string[];
    userId?: string;
  }) {
    const { searchTerms } = data;
    
    // Create some sample headlines if no external APIs are configured
    if (!isServiceConfigured.newsApi() && !isServiceConfigured.gNews()) {
      const sampleHeadlines = [
        {
          title: "Artificial Intelligence Breakthrough in Medical Diagnosis",
          url: "https://example.com/ai-medical-breakthrough",
          publishedAt: new Date(),
          source: "Tech News Daily",
          imageUrl: null,
          summary: "Researchers develop new AI system that can diagnose diseases with 95% accuracy.",
          content: "Full article content here...",
        },
        {
          title: "New Renewable Energy Record Set This Quarter",
          url: "https://example.com/renewable-energy-record",
          publishedAt: new Date(),
          source: "Green Energy Report",
          imageUrl: null,
          summary: "Solar and wind energy production reached unprecedented levels globally.",
          content: "Full article content here...",
        },
        {
          title: "Space Exploration Mission Successfully Launched",
          url: "https://example.com/space-mission-launch",
          publishedAt: new Date(),
          source: "Space News Network",
          imageUrl: null,
          summary: "NASA's latest mission aims to explore distant planets for signs of life.",
          content: "Full article content here...",
        },
      ];

      // Filter headlines by search terms if provided
      const filteredHeadlines = searchTerms && searchTerms.length > 0
        ? sampleHeadlines.filter(headline => 
            searchTerms.some(term => 
              headline.title.toLowerCase().includes(term.toLowerCase()) ||
              headline.summary.toLowerCase().includes(term.toLowerCase())
            )
          )
        : sampleHeadlines;

      await this.storeHeadlines(filteredHeadlines);
      return;
    }

    // Process from external APIs if configured
    const results = await Promise.allSettled([
      isServiceConfigured.newsApi() && this.fetchFromNewsAPI(searchTerms),
      isServiceConfigured.gNews() && this.fetchFromGNews(searchTerms),
    ]);

    const allHeadlines = [];
    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        allHeadlines.push(...result.value);
      }
    }

    await this.storeHeadlines(allHeadlines);
  }

  private async fetchFromNewsAPI(searchTerms?: string[]): Promise<any[]> {
    if (!isServiceConfigured.newsApi()) return [];

    const query = searchTerms?.join(" OR ") || "trending news";
    const url = `https://newsapi.org/v2/everything`;
    
    try {
      const response = await axios.get<NewsApiResponse>(url, {
        params: {
          q: query,
          sortBy: "popularity",
          language: "en",
          pageSize: 50,
          apiKey: env.NEWSAPI_KEY,
        },
      });

      return response.data.articles.map(article => ({
        title: article.title,
        url: article.url,
        publishedAt: new Date(article.publishedAt),
        source: article.source.name,
        imageUrl: article.urlToImage,
        summary: article.description,
        content: article.content,
      }));
    } catch (error) {
      console.error("Error fetching from NewsAPI:", error);
      return [];
    }
  }

  private async fetchFromGNews(searchTerms?: string[]): Promise<any[]> {
    if (!isServiceConfigured.gNews()) return [];

    const query = searchTerms?.join(" ") || "trending";
    const url = `https://gnews.io/api/v4/search`;
    
    try {
      const response = await axios.get<GNewsApiResponse>(url, {
        params: {
          q: query,
          lang: "en",
          country: "us",
          max: 50,
          apikey: env.GNEWS_API_KEY,
        },
      });

      return response.data.articles.map(article => ({
        title: article.title,
        url: article.url,
        publishedAt: new Date(article.publishedAt),
        source: article.source.name,
        imageUrl: article.image,
        summary: article.description,
        content: article.content,
      }));
    } catch (error) {
      console.error("Error fetching from GNews:", error);
      return [];
    }
  }

  private async storeHeadlines(headlineData: any[]): Promise<any[]> {
    const stored = [];
    
    for (const data of headlineData) {
      try {
        // Check if headline already exists
        const existing = await db
          .select()
          .from(headlines)
          .where(eq(headlines.url, data.url))
          .limit(1);

        if (existing.length === 0) {
          // Get or create news source
          let sourceId = null;
          const source = await db
            .select()
            .from(newsSources)
            .where(eq(newsSources.name, data.source))
            .limit(1);

          if (source.length > 0) {
            sourceId = source[0].id;
          } else {
            const [newSource] = await db
              .insert(newsSources)
              .values({
                name: data.source,
                url: new URL(data.url).origin,
                isActive: true,
              })
              .returning();
            sourceId = newSource.id;
          }

          // Store headline
          const [headline] = await db
            .insert(headlines)
            .values({
              sourceId,
              title: data.title,
              url: data.url,
              publishedAt: data.publishedAt,
              imageUrl: data.imageUrl,
              summary: data.summary,
              trendScore: 0, // Will be calculated by AI
            })
            .returning();
          
          stored.push(headline);
        }
      } catch (error) {
        console.error("Error storing headline:", error);
      }
    }

    return stored;
  }

  async collectArticles(headlineIds: string[]): Promise<any[]> {
    if (newsQueue) {
      const job = await newsQueue.add("collect-articles", { headlineIds }, {
        attempts: env.QUEUE_MAX_RETRIES,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
      });

      // Wait for job completion
      const result = await job.finished();
      
      // Return collected articles
      const collectedArticles = await db
        .select()
        .from(articles)
        .where(inArray(articles.headlineId, headlineIds));

      return collectedArticles;
    } else {
      // Process directly without queue
      const collectedArticles = [];
      for (const headlineId of headlineIds) {
        const article = await this.collectArticle(headlineId);
        if (article) {
          collectedArticles.push(article);
        }
      }
      return collectedArticles;
    }
  }

  private async collectArticle(headlineId: string): Promise<any> {
    try {
      // Get headline
      const [headline] = await db
        .select()
        .from(headlines)
        .where(eq(headlines.id, headlineId))
        .limit(1);

      if (!headline) return null;

      // Check if article already exists
      const existing = await db
        .select()
        .from(articles)
        .where(eq(articles.headlineId, headlineId))
        .limit(1);

      if (existing.length > 0) return existing[0];

      // Fetch full article content
      const response = await axios.get(headline.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; VertekNewsBot/1.0)",
        },
        timeout: 10000,
      });

      // Parse HTML to extract article content
      const $ = cheerio.load(response.data);
      
      // Remove script and style elements
      $("script, style").remove();
      
      // Try common article selectors
      let articleText = "";
      const selectors = [
        "article",
        "[role='article']",
        ".article-content",
        ".story-body",
        ".entry-content",
        "main",
      ];

      for (const selector of selectors) {
        const content = $(selector).text().trim();
        if (content.length > articleText.length) {
          articleText = content;
        }
      }

      // If no article content found, use meta description
      if (articleText.length < 200) {
        articleText = $('meta[name="description"]').attr("content") || 
                     $('meta[property="og:description"]').attr("content") || 
                     headline.summary || "";
      }

      // Extract author
      const author = $('meta[name="author"]').attr("content") ||
                    $('[rel="author"]').text() ||
                    $(".author-name").text() ||
                    $(".by-author").text() ||
                    null;

      // Calculate reading time (average 200 words per minute)
      const wordCount = articleText.split(/\s+/).length;
      const readingTime = Math.ceil(wordCount / 200);

      // Store article
      const [article] = await db
        .insert(articles)
        .values({
          headlineId,
          fullText: articleText,
          author,
          wordCount,
          readingTime,
          factCheckStatus: "pending",
          factScore: 0,
        })
        .returning();

      return article;
    } catch (error) {
      console.error("Error collecting article:", error);
      return null;
    }
  }

  private async updateJobStatus(
    jobId: string,
    status: string,
    result?: any,
    error?: any
  ) {
    const updates: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "processing") {
      updates.startedAt = new Date();
    } else if (status === "completed") {
      updates.completedAt = new Date();
      updates.result = result;
    } else if (status === "failed") {
      updates.completedAt = new Date();
      updates.error = error?.message || "Unknown error";
    }

    await db
      .update(processingQueue)
      .set(updates)
      .where(eq(processingQueue.id, jobId));
  }
}

export const newsAggregator = new NewsAggregator();