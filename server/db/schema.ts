import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, real, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (extending existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: varchar("role", { length: 50 }).default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// News Sources
export const newsSources = pgTable("news_sources", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  url: text("url").notNull(),
  category: varchar("category", { length: 100 }),
  trustScore: real("trust_score").default(0),
  apiEndpoint: text("api_endpoint"),
  apiKey: text("api_key"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Headlines
export const headlines = pgTable("headlines", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceId: uuid("source_id").references(() => newsSources.id),
  title: text("title").notNull(),
  url: text("url").notNull(),
  publishedAt: timestamp("published_at").notNull(),
  trendScore: integer("trend_score").default(0),
  socialMetrics: jsonb("social_metrics").$type<{
    likes?: number;
    shares?: number;
    comments?: number;
    views?: number;
  }>(),
  category: varchar("category", { length: 100 }),
  imageUrl: text("image_url"),
  summary: text("summary"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Articles
export const articles = pgTable("articles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  headlineId: uuid("headline_id").references(() => headlines.id),
  fullText: text("full_text").notNull(),
  author: text("author"),
  factCheckStatus: varchar("fact_check_status", { length: 50 }).default("pending"),
  factScore: integer("fact_score").default(0),
  factCheckDetails: jsonb("fact_check_details").$type<{
    checkedBy?: string;
    checkedAt?: string;
    issues?: string[];
    sources?: string[];
  }>(),
  backstory: text("backstory"),
  wordCount: integer("word_count"),
  readingTime: integer("reading_time"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Scripts
export const scripts = pgTable("scripts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  articleId: uuid("article_id").references(() => articles.id),
  userId: varchar("user_id").references(() => users.id),
  finalScript: text("final_script").notNull(),
  complianceScore: integer("compliance_score").default(0),
  qualityScore: integer("quality_score").default(0),
  geminiPrompt: text("gemini_prompt"),
  youtubeCompliance: jsonb("youtube_compliance").$type<{
    isCompliant?: boolean;
    issues?: string[];
    suggestions?: string[];
  }>(),
  status: varchar("status", { length: 50 }).default("draft"),
  version: integer("version").default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Media Assets
export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  scriptId: uuid("script_id").references(() => scripts.id),
  ttsAudioUrl: text("tts_audio_url"),
  voiceConfig: jsonb("voice_config").$type<{
    voiceName?: string;
    gender?: string;
    language?: string;
    speed?: number;
    pitch?: number;
  }>(),
  imagePrompts: jsonb("image_prompts").$type<string[]>().default([]),
  generatedImages: jsonb("generated_images").$type<{
    url: string;
    prompt: string;
    timestamp: string;
  }[]>().default([]),
  duration: integer("duration"),
  fileSize: integer("file_size"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Sessions
export const userSessions = pgTable("user_sessions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  sessionToken: text("session_token").notNull().unique(),
  selectedHeadlines: jsonb("selected_headlines").$type<string[]>().default([]),
  selectedArticles: jsonb("selected_articles").$type<string[]>().default([]),
  createdScripts: jsonb("created_scripts").$type<string[]>().default([]),
  preferences: jsonb("preferences").$type<{
    categories?: string[];
    sources?: string[];
    voicePreference?: string;
  }>(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

// Processing Queue
export const processingQueue = pgTable("processing_queue", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  jobType: varchar("job_type", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending"),
  payload: jsonb("payload").notNull(),
  result: jsonb("result"),
  error: text("error"),
  attempts: integer("attempts").default(0),
  priority: integer("priority").default(0),
  scheduledFor: timestamp("scheduled_for"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// API Usage Tracking
export const apiUsage = pgTable("api_usage", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  apiName: varchar("api_name", { length: 100 }).notNull(),
  endpoint: text("endpoint"),
  tokens: integer("tokens"),
  cost: real("cost"),
  responseTime: integer("response_time"),
  statusCode: integer("status_code"),
  error: text("error"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Create Zod schemas for validation
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);

export const insertNewsSourceSchema = createInsertSchema(newsSources);
export const selectNewsSourceSchema = createSelectSchema(newsSources);

export const insertHeadlineSchema = createInsertSchema(headlines);
export const selectHeadlineSchema = createSelectSchema(headlines);

export const insertArticleSchema = createInsertSchema(articles);
export const selectArticleSchema = createSelectSchema(articles);

export const insertScriptSchema = createInsertSchema(scripts);
export const selectScriptSchema = createSelectSchema(scripts);

export const insertMediaAssetSchema = createInsertSchema(mediaAssets);
export const selectMediaAssetSchema = createSelectSchema(mediaAssets);

export const insertUserSessionSchema = createInsertSchema(userSessions);
export const selectUserSessionSchema = createSelectSchema(userSessions);

export const insertProcessingQueueSchema = createInsertSchema(processingQueue);
export const selectProcessingQueueSchema = createSelectSchema(processingQueue);

export const insertApiUsageSchema = createInsertSchema(apiUsage);
export const selectApiUsageSchema = createSelectSchema(apiUsage);

// Type exports
export type User = z.infer<typeof selectUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type NewsSource = z.infer<typeof selectNewsSourceSchema>;
export type InsertNewsSource = z.infer<typeof insertNewsSourceSchema>;

export type Headline = z.infer<typeof selectHeadlineSchema>;
export type InsertHeadline = z.infer<typeof insertHeadlineSchema>;

export type Article = z.infer<typeof selectArticleSchema>;
export type InsertArticle = z.infer<typeof insertArticleSchema>;

export type Script = z.infer<typeof selectScriptSchema>;
export type InsertScript = z.infer<typeof insertScriptSchema>;

export type MediaAsset = z.infer<typeof selectMediaAssetSchema>;
export type InsertMediaAsset = z.infer<typeof insertMediaAssetSchema>;

export type UserSession = z.infer<typeof selectUserSessionSchema>;
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;

export type ProcessingQueue = z.infer<typeof selectProcessingQueueSchema>;
export type InsertProcessingQueue = z.infer<typeof insertProcessingQueueSchema>;

export type ApiUsage = z.infer<typeof selectApiUsageSchema>;
export type InsertApiUsage = z.infer<typeof insertApiUsageSchema>;