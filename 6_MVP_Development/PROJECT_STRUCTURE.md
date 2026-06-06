# SwasthyaMitra AI — Project Structure & Setup

## Project Folder Layout

```
swasthyamitra-ai/
│
├── .github/
│   └── workflows/              # GitHub Actions CI/CD
│       ├── test.yml
│       └── deploy.yml
│
├── backend/                     # Python FastAPI Server
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI app entry point
│   │   ├── config.py           # Configuration management
│   │   ├── middleware.py       # Custom middleware (logging, auth)
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── v1/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── router_chat.py        # Chat endpoint
│   │   │   │   ├── router_voice.py       # Voice endpoints
│   │   │   │   ├── router_health.py      # Health info endpoints
│   │   │   │   └── router_session.py     # Session management
│   │   │   └── dependencies.py  # Shared dependencies (auth, db)
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── language_processor.py     # Language detection, switching
│   │   │   ├── health_retriever.py       # Health KB search
│   │   │   ├── llm_service.py            # Azure OpenAI integration
│   │   │   ├── voice_service.py          # Azure Speech Services
│   │   │   ├── safety_validator.py       # Content safety checks
│   │   │   └── embeddings.py             # Vector search
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── schemas.py      # Pydantic models for API
│   │   │   ├── database.py     # SQLAlchemy ORM models
│   │   │   └── enums.py        # Constants & enumerations
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── chat_service.py           # Chat processing logic
│   │   │   ├── session_service.py        # Session management
│   │   │   ├── analytics_service.py      # Usage tracking
│   │   │   └── cache_service.py          # Redis caching
│   │   │
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   ├── connection.py   # DB connection pooling
│   │   │   ├── migrations/     # Alembic migrations
│   │   │   └── seeds/          # Initial data seeding
│   │   │
│   │   ├── utils/
│   │   │   ├── __init__.py
│   │   │   ├── logger.py       # Logging utilities
│   │   │   ├── errors.py       # Custom exceptions
│   │   │   └── validators.py   # Input validation
│   │   │
│   │   └── data/
│   │       ├── health_kb/      # Health knowledge base (JSON)
│   │       └── prompts/        # LLM prompt templates
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── unit/               # Unit tests
│   │   ├── integration/        # Integration tests
│   │   └── fixtures/           # Test data
│   │
│   ├── Dockerfile
│   ├── requirements.txt        # Python dependencies
│   ├── requirements-dev.txt    # Dev dependencies (pytest, black)
│   ├── .env.example            # Environment variables template
│   └── README.md
│
├── frontend/                    # React TypeScript App
│   ├── public/
│   │   ├── index.html
│   │   └── assets/
│   │
│   ├── src/
│   │   ├── index.tsx
│   │   ├── App.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ChatInterface/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   ├── InputBox.tsx
│   │   │   │   ├── FollowUpChips.tsx
│   │   │   │   ├── ResponseFeedback.tsx
│   │   │   │   └── ChatInterface.module.css
│   │   │   │
│   │   │   ├── VoiceInterface/
│   │   │   │   ├── VoiceRecorder.tsx
│   │   │   │   ├── VoicePlayer.tsx
│   │   │   │   ├── TranscriptReview.tsx
│   │   │   │   └── VoiceInterface.module.css
│   │   │   │
│   │   │   ├── HealthInfoCard/
│   │   │   │   ├── HealthInfoCard.tsx
│   │   │   │   └── HealthInfoCard.module.css
│   │   │   │
│   │   │   ├── Emergency/
│   │   │   │   ├── EmergencyButton.tsx
│   │   │   │   ├── EmergencyPanel.tsx
│   │   │   │   └── Emergency.module.css
│   │   │   │
│   │   │   ├── LanguageSelector/
│   │   │   │   ├── LanguageSelector.tsx
│   │   │   │   └── LanguageSelector.module.css
│   │   │   │
│   │   │   ├── Layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Layout.module.css
│   │   │   │
│   │   │   └── Common/
│   │   │       ├── Button.tsx
│   │   │       ├── Modal.tsx
│   │   │       └── LoadingSpinner.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   ├── VoicePage.tsx
│   │   │   ├── EmergencyPage.tsx
│   │   │   ├── HistoryPage.tsx
│   │   │   └── SettingsPage.tsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts          # API client (axios)
│   │   │   ├── voiceService.ts # Web Audio API wrapper
│   │   │   └── storage.ts      # LocalStorage utilities
│   │   │
│   │   ├── hooks/
│   │   │   ├── useChat.ts      # Chat logic hook
│   │   │   ├── useVoice.ts     # Voice recording hook
│   │   │   └── useSession.ts   # Session management
│   │   │
│   │   ├── types/
│   │   │   └── index.ts        # TypeScript interfaces
│   │   │
│   │   ├── utils/
│   │   │   ├── formatters.ts
│   │   │   └── validators.ts
│   │   │
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   ├── variables.css
│   │   │   └── responsive.css
│   │   │
│   │   └── context/
│   │       ├── LanguageContext.tsx
│   │       └── SessionContext.tsx
│   │
│   ├── tests/
│   │   ├── components/
│   │   └── services/
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── README.md
│
├── docs/
│   ├── ARCHITECTURE.md          # System design (created)
│   ├── API.md                   # API documentation
│   ├── DEPLOYMENT.md            # Deployment guides
│   ├── WIREFRAMES.md            # UI wireframes
│   ├── SETUP.md                 # Development setup
│   ├── FEATURES.md              # Core features spec
│   ├── DATABASE.md              # Schema & queries
│   └── TESTING.md               # Testing strategy
│
├── deployment/
│   ├── docker-compose.yml       # Local development
│   ├── docker-compose.prod.yml  # Production template
│   │
│   ├── kubernetes/              # K8s manifests (future)
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── configmap.yaml
│   │
│   └── bicep/                   # Azure IaC
│       ├── main.bicep
│       ├── modules/
│       │   ├── container_app.bicep
│       │   ├── database.bicep
│       │   ├── redis.bicep
│       │   └── storage.bicep
│       └── parameters.json
│
├── .gitignore
├── .dockerignore
├── .env.example
├── docker-compose.yml           # Full stack local dev
├── README.md                    # Main project README
├── CONTRIBUTING.md              # Contribution guidelines
└── LICENSE

```

## Folder Creation Commands

```bash
# Create full project structure
mkdir -p swasthyamitra-ai/{backend,frontend,docs,deployment}/

# Backend structure
mkdir -p backend/app/{api/v1,core,models,services,database/migrations,utils,data/{health_kb,prompts}}
mkdir -p backend/{tests/{unit,integration,fixtures}}

# Frontend structure
mkdir -p frontend/src/{components/{ChatInterface,VoiceInterface,HealthInfoCard,Emergency,LanguageSelector,Layout,Common},pages,services,hooks,types,utils,styles,context}
mkdir -p frontend/{tests/{components,services},public/assets}

# Documentation & Deployment
mkdir -p docs deployment/{kubernetes,bicep}
```

## Quick Start Command

To set up the project structure in your workspace:

```bash
cd c:\Users\dutta\OneDrive\Desktop\Capstone\ Project\ BITSoM
mkdir 6_MVP_Development
cd 6_MVP_Development

# Run the structure setup (will do this next)
```

## Key Principles

1. **Separation of Concerns**: API, Business Logic, Data Access layers clearly separated
2. **Scalability**: Microservices-ready structure (backend can be split later)
3. **Testing**: Dedicated test folders at each layer
4. **Configuration**: Environment-driven config, no hardcoded values
5. **Documentation**: Every module has clear docstrings
6. **Deployment**: IaC templates for reproducible deployments

## Next Steps

1. Create folder structure
2. Initialize backend (Python virtual environment + FastAPI)
3. Initialize frontend (React + TypeScript)
4. Create database migrations
5. Set up development environment (.env files)
6. Create deployment manifests
