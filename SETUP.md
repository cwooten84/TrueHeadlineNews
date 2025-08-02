# Vertek Setup Guide

This guide will walk you through setting up Vertek for development and production.

## 🏁 Prerequisites

### Required Software
- **Node.js 20+** - [Download here](https://nodejs.org/)
- **PostgreSQL 16+** - [Download here](https://postgresql.org/download/)
- **Redis** - [Download here](https://redis.io/download) or use Docker
- **Git** - For version control

### Required Accounts & APIs
- **Google Cloud Platform** account with Vertex AI enabled
- **NewsAPI** account - [Sign up here](https://newsapi.org/)
- **GNews** account - [Sign up here](https://gnews.io/)
- **Google Fact Check Tools** access (optional but recommended)

## 🚀 Step-by-Step Setup

### 1. Google Cloud Setup

#### Create a Google Cloud Project
```bash
# Install Google Cloud CLI if not already installed
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init

# Create a new project
gcloud projects create vertek-news-$(date +%s) --name="Vertek News"
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable aiplatform.googleapis.com
gcloud services enable generativelanguage.googleapis.com
```

#### Create Service Account
```bash
# Create service account
gcloud iam service-accounts create vertek-service-account \
    --description="Service account for Vertek News Application" \
    --display-name="Vertek Service Account"

# Grant necessary roles
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
    --member="serviceAccount:vertek-service-account@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/aiplatform.user"

# Create and download key
gcloud iam service-accounts keys create ./credentials/service-account-key.json \
    --iam-account=vertek-service-account@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

#### Get Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Click "Get API Key"
3. Create a new API key
4. Copy the key for your environment variables

### 2. Database Setup

#### PostgreSQL Installation
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# macOS with Homebrew
brew install postgresql
brew services start postgresql

# Create database
sudo -u postgres createdb vertek_news
sudo -u postgres createuser vertek_user --pwprompt
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE vertek_news TO vertek_user;"
```

#### Redis Installation
```bash
# Ubuntu/Debian
sudo apt install redis-server

# macOS with Homebrew
brew install redis
brew services start redis

# Or use Docker
docker run -d --name redis -p 6379:6379 redis:alpine
```

### 3. Application Setup

#### Clone and Install Dependencies
```bash
git clone <your-repository-url>
cd vertek-news
npm install
```

#### Environment Configuration
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Database Configuration
DATABASE_URL=postgresql://vertek_user:your_password@localhost:5432/vertek_news

# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/service-account-key.json

# Vertex AI Configuration
VERTEX_AI_LOCATION=us-central1
VERTEX_AI_MODEL=gemini-2.0-flash-002

# Google Gemini API
GEMINI_API_KEY=your-gemini-api-key

# News APIs
NEWSAPI_KEY=your-newsapi-key
GNEWS_API_KEY=your-gnews-api-key

# Fact Checking APIs (Optional)
GOOGLE_FACT_CHECK_API_KEY=your-fact-check-api-key
JINA_API_KEY=your-jina-api-key

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Session Configuration
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Application Settings
NODE_ENV=development
PORT=5000
```

#### Database Migration
```bash
# Run database migrations
npm run db:push
```

### 4. Verify Setup

#### Test API Connections
```bash
# Start the application
npm run dev
```

Check the following:
1. Application starts without errors
2. Database connection is established
3. Redis connection is working
4. No TypeScript errors

#### Test API Endpoints
```bash
# Test user registration
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'

# Test news aggregation (after login)
curl -X POST http://localhost:5000/api/news/aggregate \
  -H "Content-Type: application/json" \
  -d '{"searchTerms":["AI","technology"]}'
```

## 🔧 Development Workflow

### Available Scripts
```bash
# Development
npm run dev          # Start development server with hot reload
npm run check        # Run TypeScript type checking
npm run build        # Build for production
npm start           # Start production server

# Database
npm run db:push     # Push schema changes to database
```

### Debugging

#### Enable Debug Logging
```env
NODE_ENV=development
DEBUG=vertek:*
```

#### Common Issues

**1. Database Connection Issues**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql
sudo -u postgres psql -c "SELECT version();"

# Test connection
psql -h localhost -U vertek_user -d vertek_news -c "SELECT NOW();"
```

**2. Redis Connection Issues**
```bash
# Check Redis status
redis-cli ping

# Check Redis logs
sudo journalctl -u redis
```

**3. Google Cloud Authentication**
```bash
# Test authentication
gcloud auth application-default print-access-token

# Verify service account permissions
gcloud projects get-iam-policy YOUR_PROJECT_ID
```

## 🚀 Production Deployment

### Environment Preparation
```bash
# Set production environment
export NODE_ENV=production

# Install only production dependencies
npm ci --only=production
```

### Security Checklist
- [ ] Change default session secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS/TLS
- [ ] Set up proper firewall rules
- [ ] Configure rate limiting
- [ ] Secure API keys in environment variables
- [ ] Set up monitoring and logging

### Process Management
```bash
# Using PM2
npm install -g pm2
pm2 start npm --name "vertek" -- start
pm2 startup
pm2 save

# Using systemd (Ubuntu/Debian)
sudo cp vertek.service /etc/systemd/system/
sudo systemctl enable vertek
sudo systemctl start vertek
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Monitoring & Maintenance

### Health Checks
```bash
# Application health
curl http://localhost:5000/api/health

# Database health
psql -h localhost -U vertek_user -d vertek_news -c "SELECT 1;"

# Redis health
redis-cli ping
```

### Log Management
```bash
# View application logs
tail -f logs/app.log

# View system logs
journalctl -u vertek -f
```

### Backup Strategy
```bash
# Database backup
pg_dump -h localhost -U vertek_user vertek_news > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -h localhost -U vertek_user vertek_news < backup_20241201.sql
```

## 🆘 Troubleshooting

### Common Error Messages

**"Database connection failed"**
- Check PostgreSQL service status
- Verify connection string in `.env`
- Ensure database exists and user has permissions

**"Redis connection refused"**
- Start Redis service
- Check Redis configuration
- Verify REDIS_URL in environment

**"Vertex AI authentication failed"**
- Check service account key file exists
- Verify Google Cloud project ID
- Ensure Vertex AI API is enabled

**"NewsAPI rate limit exceeded"**
- Check your NewsAPI usage
- Consider upgrading your plan
- Implement proper caching

### Getting Help
1. Check the application logs
2. Verify all environment variables
3. Test each service independently
4. Check the GitHub issues page
5. Contact support if needed

---

🎉 **Congratulations! You've successfully set up Vertek.** Start aggregating and transforming news with AI!