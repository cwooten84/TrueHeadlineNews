# Vertek AI Agent Team - Your Specialized Development Squad

Welcome to your **7-agent specialized development team** for the Vertek AI-powered news platform! Each agent is designed with deep expertise in specific domains of your application.

## 🏗️ Team Architecture Overview

Your agent team follows a **domain-driven specialization model** where each agent handles specific aspects of the Vertek platform:

```
┌─────────────────────────────────────────────────────────────┐
│                    VERTEK AI AGENT TEAM                    │
├─────────────────────────────────────────────────────────────┤
│  News Intelligence  │  Content Creator  │  Media Producer  │
│  ┌─────────────────┐│ ┌────────────────┐│ ┌──────────────┐ │
│  │ • News APIs     ││ │ • Script Gen   ││ │ • TTS Audio  │ │
│  │ • Fact Checking ││ │ • YouTube      ││ │ • Voice Mgmt │ │
│  │ • Trend Analysis││ │   Compliance   ││ │ • Image Gen  │ │
│  └─────────────────┘│ └────────────────┘│ └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│ Database Architect  │  API Integrator   │ Frontend Engineer│
│ ┌─────────────────┐ │ ┌────────────────┐│ ┌──────────────┐ │
│ │ • PostgreSQL    │ │ │ • Google Cloud ││ │ • React/TS   │ │
│ │ • Drizzle ORM   │ │ │ • External APIs││ │ • shadcn/ui  │ │
│ │ • Performance   │ │ │ • Auth & Rate  ││ │ • TanStack   │ │
│ │   Optimization  │ │ │   Limiting     ││ │   Query      │ │
│ └─────────────────┘ │ └────────────────┘│ └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    QA Specialist                            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ • Code Quality  • Testing  • Compliance  • Security    │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Agent Specializations

### 1. **News Intelligence Agent** (`news-intelligence`)
**Use for**: News API integration, trend analysis, fact-checking
- ✅ News aggregation from multiple sources (NewsAPI, GNews)
- ✅ AI-powered trend scoring and social metrics analysis
- ✅ Fact-checking with Google Fact Check Tools API
- ✅ Content extraction and backstory generation

### 2. **Content Creator Agent** (`content-creator`)
**Use for**: Script generation, YouTube compliance, content enhancement
- ✅ YouTube-compliant script generation from news articles
- ✅ Multi-tone content creation (professional, conversational, dramatic)
- ✅ Quality scoring and compliance verification
- ✅ Narrative development and engagement optimization

### 3. **Media Producer Agent** (`media-producer`)
**Use for**: TTS audio creation, voice management, media optimization
- ✅ High-quality TTS audio generation with 40+ voice options
- ✅ Voice parameter optimization and batch processing
- ✅ Image prompt generation for visual content
- ✅ Media asset optimization and delivery

### 4. **Database Architect Agent** (`database-architect`)
**Use for**: PostgreSQL optimization, schema design, performance tuning
- ✅ Database schema design and migration management
- ✅ Query optimization for high-volume news processing
- ✅ Drizzle ORM configuration and type safety
- ✅ Performance monitoring and scaling strategies

### 5. **API Integration Agent** (`api-integrator`)
**Use for**: External service integration, authentication, rate limiting
- ✅ Google Cloud services (Vertex AI, Gemini API) integration
- ✅ News API management and authentication
- ✅ Error handling, retry logic, and circuit breakers
- ✅ Security and credential management

### 6. **Frontend Engineer Agent** (`frontend-engineer`)
**Use for**: React development, UI/UX, state management
- ✅ React 18 + TypeScript component development
- ✅ TanStack Query optimization and data management
- ✅ shadcn/ui and Tailwind CSS styling
- ✅ Responsive design and accessibility compliance

### 7. **QA Specialist Agent** (`qa-specialist`)
**Use for**: Testing, compliance checking, security auditing
- ✅ **Proactive code review** - Use after any significant code changes
- ✅ Automated testing implementation and validation
- ✅ YouTube compliance and accessibility checking
- ✅ Security auditing and performance monitoring

## 🚀 How to Use Your Agent Team

### **Automatic Agent Invocation**
Claude Code will **automatically delegate** tasks to the appropriate specialist based on the work you're doing. You don't need to manually invoke agents - just work on your features and the right expert will be called!

### **Manual Agent Invocation**
If you want to specifically use an agent, use the `/agents` command or mention tasks like:
- "Let's have the **news-intelligence** agent optimize our news aggregation"
- "I need the **qa-specialist** to review this code for security issues"
- "Have the **content-creator** improve our script generation quality"

### **Common Workflows**

#### **Adding New Features**
1. **Frontend Engineer** creates UI components
2. **Database Architect** designs data models
3. **API Integrator** connects external services
4. **QA Specialist** tests and validates everything

#### **News Processing Pipeline**
1. **News Intelligence** aggregates and analyzes content
2. **Content Creator** generates scripts from articles
3. **Media Producer** creates audio and visual assets
4. **QA Specialist** validates compliance and quality

#### **Performance Optimization**
1. **Database Architect** optimizes queries and schema
2. **Frontend Engineer** improves UI performance
3. **API Integrator** optimizes external service calls
4. **QA Specialist** validates performance benchmarks

## 🔧 Agent Collaboration Patterns

### **Cross-Agent Dependencies**
- **News Intelligence** → **Content Creator**: Provides verified articles for script generation
- **Content Creator** → **Media Producer**: Provides scripts for audio/visual production
- **Database Architect** ↔ **All Agents**: Optimizes data access patterns
- **QA Specialist** → **All Agents**: Provides quality feedback and testing

### **Shared Responsibilities**
- **Error Handling**: All agents implement robust error handling
- **Performance**: All agents optimize for speed and efficiency
- **Security**: All agents follow security best practices
- **Testing**: All agents create testable, maintainable code

## 📈 Quality Standards

Each agent maintains specific quality benchmarks:

### **Performance Targets**
- API responses < 200ms for critical endpoints
- Database queries < 100ms for common operations
- Frontend load times < 2 seconds
- TTS generation < 30 seconds per script

### **Compliance Requirements**
- 100% YouTube policy compliance for scripts
- WCAG 2.1 AA accessibility compliance
- GDPR data handling compliance
- 90%+ test coverage for critical logic

## 🎯 Getting Started

### **Next Steps**
1. **Start with any development task** - agents will automatically assist
2. **Use `/agents` command** to see available agents and create new ones
3. **Review agent configurations** in `.claude/agents/` directory
4. **Customize agents** by editing their Markdown configuration files

### **Pro Tips**
- Agents work **proactively** - they'll jump in when they detect relevant work
- **QA Specialist** should be used after **every significant code change**
- Agents **collaborate automatically** - no need to coordinate manually
- Each agent has **deep domain expertise** - trust their specialized knowledge

## 🔄 Continuous Improvement

Your agent team learns and improves:
- **Performance metrics** are tracked and optimized
- **Quality standards** are continuously raised
- **New capabilities** are added based on project needs
- **Team coordination** improves with usage patterns

---

**Welcome to the future of AI-assisted development!** Your specialized agent team is ready to help you build an exceptional news platform. 🚀