# SwasthyaMitra AI — MVP Development Guide Index

## 📚 Documentation Map

Welcome! Start here to understand the SwasthyaMitra AI MVP project structure and development roadmap.

---

## Quick Links

### 🏗️ **System Design**
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Complete system architecture, data flow diagrams, tech stack rationale
  - System architecture diagram
  - Data flow (text chat, voice chat)
  - Core components breakdown
  - API contract examples
  - Deployment architecture
  - Security & compliance
  - Scalability considerations
  - Performance targets

### 📁 **Project Setup**
- **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Complete folder organization and project structure
  - Backend folder structure (FastAPI + Python)
  - Frontend folder structure (React + TypeScript)
  - Documentation & deployment folders
  - Folder creation commands
  - Key principles

### 🖼️ **UI/UX Design**
- **[WIREFRAMES.md](./WIREFRAMES.md)** - Complete wireframes, mockups, and design system
  - Welcome/home screen
  - Chat interface with messages
  - Voice recording interface
  - Health information cards
  - Settings & language selection
  - Emergency escalation flow
  - Responsive design (mobile/tablet)
  - Design system (colors, typography, spacing)
  - Accessibility features
- **[wireframe_prototype/](./wireframe_prototype/)** - Browser-ready static prototype for reviewing the overall MVP wireframes
  - Home, chat, voice, settings, emergency, health-card, state, and analytics screens
  - Responsive mobile/tablet/desktop layout
  - Static HTML/CSS/JS, no backend required
- **[frontend/](./frontend/)** - React + TypeScript interactive MVP scaffold
  - Uses mock APIs locally before backend integration
  - Excludes image attachment from MVP
  - Includes placeholder Hindi, Tamil, and Bengali UI strings
  - Stubs health guidance and local hospital data for early interaction testing

### ⚙️ **Development Setup**
- **[SETUP.md](./SETUP.md)** - Development environment setup guide
  - Prerequisites
  - Backend setup (Python 3.11 + FastAPI)
  - Frontend setup (Node.js + React)
  - Database setup (PostgreSQL)
  - Redis setup
  - Docker Compose for local development
  - IDE setup (VS Code)
  - Testing setup
  - Troubleshooting guide

### ✨ **Core Features**
- **[FEATURES.md](./FEATURES.md)** - Complete MVP features specification
  - Feature priority matrix (Must Have, Should Have, Could Have)
  - Text chat interface (2-3 sections)
  - Voice chat interface (input + output)
  - Health information retrieval
  - Language support (Hindi, Tamil, Bengali)
  - Session & user management
  - Emergency & escalation
  - Analytics & monitoring
  - Implementation roadmap
  - Success metrics

### 🚀 **Deployment**
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete deployment guide
  - Local development with Docker Compose
  - Azure staging deployment (step-by-step)
  - Production deployment with Infrastructure as Code (Bicep)
  - CI/CD pipeline with GitHub Actions
  - Monitoring & logging
  - Cost optimization
  - Troubleshooting

---

## 🎯 Getting Started (5 Steps)

### Step 1: Understand the Architecture
Read **ARCHITECTURE.md** to understand:
- How all components work together
- Data flow for text and voice interactions
- Technology stack and why we chose it
- Deployment targets (local, staging, production)

**Time: 15 minutes**

### Step 2: Set Up Development Environment
Follow **SETUP.md** to:
- Install Python, Node.js, and Docker
- Create Python virtual environment
- Install dependencies
- Set up databases (PostgreSQL + Redis)
- Run the full stack locally with Docker Compose

**Time: 1-2 hours** (first time setup)

### Step 3: Understand the Project Structure
Review **PROJECT_STRUCTURE.md** to:
- See how files are organized
- Understand backend module organization
- Understand frontend component structure
- Know where to add new features

**Time: 20 minutes**

### Step 4: Review UI/UX Design
Study **WIREFRAMES.md** to:
- Understand user flows
- See mockups of each screen
- Learn the design system
- Review accessibility requirements

**Time: 30 minutes**

### Step 5: Implement Features
Use **FEATURES.md** to:
- See which features to build first
- Understand acceptance criteria for each feature
- Reference user stories and acceptance criteria
- Follow the implementation roadmap

**Time: Ongoing (development phase)**

---

## 📊 Project Overview

### MVP Timeline
- **Duration**: 12 weeks (3 months)
- **Team Size**: 2-3 developers (1 backend, 1 frontend, 1 DevOps/full-stack)
- **Phases**: Setup → Build → Test → Deploy

### Core Technology Stack
| Layer | Technology | Why |
|-------|-----------|-----|
| **Backend** | Python 3.11 + FastAPI | Great for ML/AI, async, simple deployment |
| **Frontend** | React 18 + TypeScript | Modern, component-based, large ecosystem |
| **Database** | PostgreSQL | ACID, JSON support, vector search ready |
| **Cache** | Redis | Session management, query caching |
| **Voice** | Azure Speech Services | Multi-language, reliable, enterprise-grade |
| **LLM** | Azure OpenAI | GPT-3.5/4, enterprise support |
| **Container** | Docker | Local dev consistency, production deployment |
| **IaC** | Bicep | Azure-native, easier than ARM templates |

### MVP Features
✅ **Text Chat** - Conversational health guidance in multiple languages  
✅ **Voice Chat** - Speech-to-text and text-to-speech support  
✅ **3 Languages** - Hindi, Tamil, Bengali (pilot phase)  
✅ **Health Knowledge Base** - 100+ common health topics  
✅ **Safety Validation** - Automated checks to prevent harmful advice  
✅ **Emergency Escalation** - One-click access to emergency services  
✅ **Analytics** - Usage tracking for continuous improvement  

### Deployment Targets
1. **Local**: Docker Compose (all services)
2. **Staging**: Azure Container Apps (manual deployment)
3. **Production**: Azure Container Apps (CI/CD via GitHub Actions)

---

## 📝 Development Workflow

### For Backend Developers
1. Read: ARCHITECTURE.md → PROJECT_STRUCTURE.md → FEATURES.md
2. Setup: Follow SETUP.md (Backend section)
3. Create: Use PROJECT_STRUCTURE.md as guide for file organization
4. Implement: Build endpoints following FEATURES.md specs
5. Deploy: Use DEPLOYMENT.md for Azure setup

### For Frontend Developers
1. Read: WIREFRAMES.md → PROJECT_STRUCTURE.md → FEATURES.md
2. Setup: Follow SETUP.md (Frontend section)
3. Design: Implement components matching WIREFRAMES.md
4. Integrate: Connect to backend APIs (specs in FEATURES.md)
5. Deploy: Use DEPLOYMENT.md for Azure setup

### For DevOps/Infrastructure
1. Read: ARCHITECTURE.md → DEPLOYMENT.md
2. Setup: Create Azure resources using Deployment.md step-by-step
3. IaC: Convert manual steps to Bicep templates
4. CI/CD: Set up GitHub Actions pipeline (in DEPLOYMENT.md)
5. Monitor: Configure Application Insights & alerts

---

## 🧪 Quality Assurance

### Testing Strategy
- **Backend**: pytest with 80%+ coverage
- **Frontend**: Jest + React Testing Library
- **E2E**: Playwright for critical user flows
- **Load**: k6 for performance testing

### Pre-Commit Checklist
- [ ] Code formatted (Black for Python, Prettier for JS)
- [ ] Tests pass locally
- [ ] No console errors/warnings
- [ ] Documentation updated
- [ ] Git commit message is clear and descriptive

### Code Review Standards
- [ ] Requirements met (acceptance criteria)
- [ ] Tests included (80%+ coverage)
- [ ] Backwards compatible
- [ ] Security considerations addressed
- [ ] Documentation clear and complete

---

## 🔗 External Resources

### Official Documentation
- [FastAPI Official Docs](https://fastapi.tiangolo.com/)
- [React Official Docs](https://react.dev/)
- [Azure Container Apps](https://learn.microsoft.com/azure/container-apps/)
- [Bicep Language Reference](https://learn.microsoft.com/azure/azure-resource-manager/bicep/)

### Learning Resources
- [Python Best Practices](https://peps.python.org/pep-0008/)
- [React Patterns](https://react-patterns.com/)
- [Azure Architecture Center](https://learn.microsoft.com/azure/architecture/)

### Community
- GitHub Discussions: Ask questions
- GitHub Issues: Report bugs or request features
- Pull Requests: Contribute improvements

---

## ❓ FAQ

### Q: How do I start development?
**A**: Follow the 5 steps in "Getting Started" section above. Start with reading ARCHITECTURE.md, then SETUP.md.

### Q: How long does local setup take?
**A**: 1-2 hours first time (Python, Node, Docker, databases). Then 30 seconds subsequent times (`docker compose up -d`).

### Q: Where do I find API documentation?
**A**: Once backend is running, visit `http://localhost:8000/docs` (Swagger UI) or `http://localhost:8000/redoc` (ReDoc).

### Q: How do I deploy to Azure?
**A**: Follow DEPLOYMENT.md. Staging deployment is ~1 hour (first time), production is fully automated with GitHub Actions.

### Q: What if I get stuck?
**A**: 
1. Check the Troubleshooting section in SETUP.md
2. Search GitHub Issues
3. Open a GitHub Discussion with details
4. Check Azure documentation links in "External Resources"

### Q: Can I use different tech stack?
**A**: This is a recommended stack for MVP. If you want to diverge (e.g., use Node.js instead of Python), discuss with team first to ensure consistency.

---

## 📞 Project Contacts

- **Technical Lead**: [To be assigned]
- **Product Owner**: [To be assigned]
- **DevOps**: [To be assigned]

---

## 📄 Document Versions

| Document | Last Updated | Version |
|----------|--------------|---------|
| ARCHITECTURE.md | June 5, 2026 | 1.0 |
| PROJECT_STRUCTURE.md | June 5, 2026 | 1.0 |
| WIREFRAMES.md | June 5, 2026 | 1.0 |
| SETUP.md | June 5, 2026 | 1.0 |
| FEATURES.md | June 5, 2026 | 1.0 |
| DEPLOYMENT.md | June 5, 2026 | 1.0 |

---

## 🎉 Next Steps

1. **Share this guide** with your development team
2. **Assign roles**: Who owns backend? Frontend? DevOps?
3. **Set up infrastructure**: Run through DEPLOYMENT.md staging steps
4. **Create project board**: Track implementation roadmap from FEATURES.md
5. **Begin development**: Start with backend API endpoints, then frontend components
6. **Test continuously**: Follow quality assurance checklist above

---

**Good luck with SwasthyaMitra AI! 🚀**

Questions? Open an issue on GitHub or create a discussion.
