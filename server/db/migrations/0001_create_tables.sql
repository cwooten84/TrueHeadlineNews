-- Create tables for Vertek News Application

-- Users table (extend existing)
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user';
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();

-- News Sources
CREATE TABLE IF NOT EXISTS news_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  category VARCHAR(100),
  trust_score REAL DEFAULT 0,
  api_endpoint TEXT,
  api_key TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Headlines
CREATE TABLE IF NOT EXISTS headlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES news_sources(id),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  published_at TIMESTAMP NOT NULL,
  trend_score INTEGER DEFAULT 0,
  social_metrics JSONB,
  category VARCHAR(100),
  image_url TEXT,
  summary TEXT,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Articles
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  headline_id UUID REFERENCES headlines(id),
  full_text TEXT NOT NULL,
  author TEXT,
  fact_check_status VARCHAR(50) DEFAULT 'pending',
  fact_score INTEGER DEFAULT 0,
  fact_check_details JSONB,
  backstory TEXT,
  word_count INTEGER,
  reading_time INTEGER,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Scripts
CREATE TABLE IF NOT EXISTS scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES articles(id),
  user_id VARCHAR REFERENCES users(id),
  final_script TEXT NOT NULL,
  compliance_score INTEGER DEFAULT 0,
  quality_score INTEGER DEFAULT 0,
  gemini_prompt TEXT,
  youtube_compliance JSONB,
  status VARCHAR(50) DEFAULT 'draft',
  version INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Media Assets
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  script_id UUID REFERENCES scripts(id),
  tts_audio_url TEXT,
  voice_config JSONB,
  image_prompts JSONB DEFAULT '[]',
  generated_images JSONB DEFAULT '[]',
  duration INTEGER,
  file_size INTEGER,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- User Sessions
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR REFERENCES users(id),
  session_token TEXT NOT NULL UNIQUE,
  selected_headlines JSONB DEFAULT '[]',
  selected_articles JSONB DEFAULT '[]',
  created_scripts JSONB DEFAULT '[]',
  preferences JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
  expires_at TIMESTAMP
);

-- Processing Queue
CREATE TABLE IF NOT EXISTS processing_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  payload JSONB NOT NULL,
  result JSONB,
  error TEXT,
  attempts INTEGER DEFAULT 0,
  priority INTEGER DEFAULT 0,
  scheduled_for TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- API Usage Tracking
CREATE TABLE IF NOT EXISTS api_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR REFERENCES users(id),
  api_name VARCHAR(100) NOT NULL,
  endpoint TEXT,
  tokens INTEGER,
  cost REAL,
  response_time INTEGER,
  status_code INTEGER,
  error TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_headlines_trend_score ON headlines(trend_score DESC);
CREATE INDEX IF NOT EXISTS idx_headlines_published_at ON headlines(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_headlines_source_id ON headlines(source_id);
CREATE INDEX IF NOT EXISTS idx_articles_headline_id ON articles(headline_id);
CREATE INDEX IF NOT EXISTS idx_scripts_user_id ON scripts(user_id);
CREATE INDEX IF NOT EXISTS idx_scripts_status ON scripts(status);
CREATE INDEX IF NOT EXISTS idx_processing_queue_status ON processing_queue(status);
CREATE INDEX IF NOT EXISTS idx_api_usage_user_id ON api_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_created_at ON api_usage(created_at);

-- Insert default news sources
INSERT INTO news_sources (name, url, category, trust_score, is_active) VALUES
  ('Google News', 'https://news.google.com', 'General', 8.5, true),
  ('Reuters', 'https://reuters.com', 'General', 9.2, true),
  ('Associated Press', 'https://apnews.com', 'General', 9.0, true),
  ('BBC News', 'https://bbc.com/news', 'General', 8.8, true),
  ('TechCrunch', 'https://techcrunch.com', 'Technology', 8.0, true),
  ('Ars Technica', 'https://arstechnica.com', 'Technology', 8.5, true),
  ('The Verge', 'https://theverge.com', 'Technology', 8.2, true),
  ('MIT Technology Review', 'https://technologyreview.com', 'Technology', 9.0, true)
ON CONFLICT DO NOTHING;