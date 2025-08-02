# Vertek - AI-Powered News Application

🚀 **An intelligent news aggregation platform powered by Google Vertex AI and Gemini**

Vertek is a full-stack application that revolutionizes news consumption by leveraging cutting-edge AI technology to aggregate, analyze, fact-check, and transform news content into YouTube-compliant scripts with text-to-speech capabilities.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Express Backend │    │  Google Cloud   │
│                 │◄──►│                  │◄──►│                 │
│  - Dashboard    │    │  - News Routes   │    │  - Vertex AI    │
│  - UI Components│    │  - Script Routes │    │  - Gemini API   │
│  - TanStack     │    │  - Media Routes  │    │  - TTS Service  │
│    Query        │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                ▲
                                │
                       ┌────────▼─────────┐
                       │   PostgreSQL     │
                       │   Database       │
                       │                  │
                       │  - News Schema   │
                       │  - User Data     │
                       │  - Media Assets  │
                       └──────────────────┘
```

## ✨ Features

### 🔍 **Phase 1: News Gathering & Ranking**
- **Multi-source aggregation** from Google News, NewsAPI, GNews, and more
- **AI-powered trend analysis** with 1-10 scoring system
- **Social media engagement metrics** integration
- **Real-time news search** with custom filters

### 🔍 **Phase 2: Article Collection & Fact-Checking**
- **Intelligent article extraction** using Cheerio web scraping
- **AI fact-checking** with Google Fact Check Tools API
- **Multi-layered verification** using Vertex AI and external APIs
- **Credibility scoring** from 1-10 scale

### ✍️ **Phase 3: Content Enhancement**
- **AI-generated backstories** (200 words) for context
- **Historical analysis** and significance assessment
- **Context enrichment** for better understanding

### 📝 **Phase 4: Script Generation & Compliance**
- **YouTube-compliant script generation** using Vertex AI
- **Multi-tone support** (professional, conversational, dramatic, educational)
- **Compliance checking** against YouTube policies
- **Quality scoring** (1-100 scale)

### 🎵 **Phase 5: Visual & Audio Integration**
- **40 US voice options** for text-to-speech
- **Gemini TTS integration** with voice previews
- **Image prompt generation** for visual content
- **Batch export functionality**

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **TanStack Query** for state management
- **Wouter** for routing
- **Tailwind CSS** with shadcn/ui components
- **Lucide React** icons

### Backend
- **Node.js** with Express and TypeScript
- **Drizzle ORM** with PostgreSQL
- **Bull Queue** for job processing
- **Redis** for caching and queues
- **Bcrypt** for password hashing

### AI & APIs
- **Google Vertex AI** (Gemini 2.0 Flash)
- **Google Gemini API** for TTS
- **NewsAPI, GNews** for news aggregation
- **Google Fact Check Tools API**
- **Jina Reader Grounding API**

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Redis
- Google Cloud Project with Vertex AI enabled

### 1. Clone and Install
```bash
git clone <repository-url>
cd vertek-news
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
```

Configure your `.env` file:
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/vertek_news

# Google Cloud
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/service-account-key.json
GEMINI_API_KEY=your-gemini-api-key

# News APIs
NEWSAPI_KEY=your-newsapi-key
GNEWS_API_KEY=your-gnews-api-key

# Fact Checking
GOOGLE_FACT_CHECK_API_KEY=your-fact-check-api-key

# Redis
REDIS_URL=redis://localhost:6379
```

### 3. Database Setup
```bash
# Create database and run migrations
npm run db:push
```

### 4. Start Development
```bash
npm run dev
```

Visit `http://localhost:5000` to access the application.

## 📊 Database Schema

### Core Tables
- **`users`** - User authentication and profiles
- **`news_sources`** - Configured news sources
- **`headlines`** - Aggregated news headlines with trend scores
- **`articles`** - Full article content with fact-check results
- **`scripts`** - Generated YouTube scripts with compliance scores
- **`media_assets`** - TTS audio files and image prompts
- **`processing_queue`** - Background job management

## 🔧 API Endpoints

### News Routes (`/api/news`)
- `GET /headlines` - Fetch headlines with filters
- `POST /headlines/:id/grade` - Grade headline trend score
- `POST /articles/collect` - Collect full articles
- `POST /articles/:id/fact-check` - Fact-check article
- `POST /aggregate` - Trigger news aggregation

### Script Routes (`/api/scripts`)
- `POST /generate` - Generate YouTube script
- `GET /` - Get user scripts
- `PUT /:id` - Update script
- `POST /:id/compliance` - Check compliance

### Media Routes (`/api/media`)
- `GET /voices` - List available TTS voices
- `POST /tts/generate` - Generate TTS audio
- `POST /tts/preview` - Preview voice sample
- `POST /image-prompts` - Generate image prompts
- `GET /export/:scriptId` - Export batch file

## 🎯 AI Agent Architecture

Vertek uses a **multi-agent architecture** powered by Vertex AI:

1. **News Hunter Agent** - Searches and aggregates headlines
2. **Trend Analyzer Agent** - Grades content based on metrics
3. **Fact Checker Agent** - Verifies article accuracy
4. **Script Writer Agent** - Creates YouTube-compliant scripts
5. **Media Generator Agent** - Handles TTS and image prompts

## 🔐 Security Features

- **bcrypt password hashing**
- **Session-based authentication**
- **Rate limiting** on API endpoints
- **Environment variable protection**
- **Input validation** with Zod schemas
- **SQL injection prevention** with Drizzle ORM

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment Variables for Production
Ensure all required environment variables are set:
- Database connections
- Google Cloud credentials
- API keys for news sources
- Redis connection
- Session secrets

## 📈 Performance Considerations

- **Redis caching** for frequently accessed data
- **Bull queues** for background processing
- **Connection pooling** for database
- **Optimized queries** with proper indexing
- **Rate limiting** to prevent API abuse

## 🧪 Testing

```bash
# Type checking
npm run check

# Build verification
npm run build

# Run tests (when implemented)
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests and documentation
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🛟 Support

For support and questions:
- Check the documentation
- Create an issue on GitHub
- Contact the development team

---

**Built with ❤️ using Vertex AI, React, and Node.js**