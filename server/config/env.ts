import { z } from "zod";

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().default("postgresql://localhost:5432/vertek_news"),
  
  // Google Cloud
  GOOGLE_CLOUD_PROJECT_ID: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  
  // Vertex AI
  VERTEX_AI_LOCATION: z.string().default("us-central1"),
  VERTEX_AI_MODEL: z.string().default("gemini-2.0-flash-002"),
  
  // Gemini API
  GEMINI_API_KEY: z.string().optional(),
  
  // News APIs
  NEWSAPI_KEY: z.string().optional(),
  GNEWS_API_KEY: z.string().optional(),
  AYLIEN_APP_ID: z.string().optional(),
  AYLIEN_APP_KEY: z.string().optional(),
  
  // Fact Checking
  GOOGLE_FACT_CHECK_API_KEY: z.string().optional(),
  JINA_API_KEY: z.string().optional(),
  
  // Redis
  REDIS_URL: z.string().default("redis://localhost:6379"),
  
  // Session
  SESSION_SECRET: z.string().default("development-secret-change-in-production"),
  
  // Application
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().transform(Number).default("5000"),
  
  // CORS
  FRONTEND_URL: z.string().default("http://localhost:5000"),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default("900000"),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default("100"),
  
  // AI Model Settings
  AI_TEMPERATURE: z.string().transform(Number).default("0.7"),
  AI_MAX_TOKENS: z.string().transform(Number).default("2048"),
  AI_TOP_P: z.string().transform(Number).default("0.9"),
  
  // TTS Settings
  TTS_DEFAULT_VOICE: z.string().default("en-US-Studio-M"),
  TTS_SPEAKING_RATE: z.string().transform(Number).default("1.0"),
  TTS_PITCH: z.string().transform(Number).default("0.0"),
  
  // Content Settings
  BACKSTORY_WORD_COUNT: z.string().transform(Number).default("200"),
  SCRIPT_MIN_QUALITY_SCORE: z.string().transform(Number).default("70"),
  FACT_CHECK_MIN_SCORE: z.string().transform(Number).default("7"),
  
  // Queue Settings
  QUEUE_CONCURRENCY: z.string().transform(Number).default("5"),
  QUEUE_MAX_RETRIES: z.string().transform(Number).default("3"),
  
  // Storage
  UPLOAD_DIR: z.string().default("./uploads"),
  MAX_FILE_SIZE: z.string().transform(Number).default("10485760"),
});

export const env = envSchema.parse(process.env);

// Type-safe environment variables
export type Env = z.infer<typeof envSchema>;

// Helper to check if a service is configured
export const isServiceConfigured = {
  vertexAI: () => !!(env.GOOGLE_CLOUD_PROJECT_ID && env.GOOGLE_APPLICATION_CREDENTIALS),
  gemini: () => !!env.GEMINI_API_KEY,
  newsApi: () => !!env.NEWSAPI_KEY,
  gNews: () => !!env.GNEWS_API_KEY,
  aylien: () => !!(env.AYLIEN_APP_ID && env.AYLIEN_APP_KEY),
  factCheck: () => !!env.GOOGLE_FACT_CHECK_API_KEY,
  jina: () => !!env.JINA_API_KEY,
};