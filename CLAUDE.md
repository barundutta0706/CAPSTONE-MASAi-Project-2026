# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SwasthyaMitra AI is a multilingual AI-powered voice and chat healthcare assistant designed for underserved and non-English-speaking communities in India. The MVP supports Hindi, Tamil, and Bengali with voice-first interaction for low-literacy users.

**Core Mission**: Enable every user to get understandable, trusted healthcare guidance in their own language anytime through voice or chat.

## Architecture

### System Design
- **Frontend**: React 18 + TypeScript (Vite), voice recording via Web Audio API
- **Backend**: Python 3.11 + FastAPI, async architecture
- **Database**: PostgreSQL (with SQLAlchemy ORM)
- **Cache**: Redis for sessions and query caching
- **Voice**: Sarvam AI for speech-to-text and text-to-speech (Indian languages)
- **LLM**: Azure OpenAI for response generation with RAG pipeline
- **Deployment**: Docker + Azure Container Apps

### Three-Agent Pipeline
The backend implements a three-stage agentic pipeline for voice consultations:

1. **SymptomUnderstandingAgent** (`app/core/agents.py`): Transcribes audio to text using Sarvam AI
2. **HealthGuidanceAgent** (`app/core/agents.py`): Retrieves health knowledge and generates plain-language guidance
3. **EscalationAgent** (`app/core/agents.py`): Evaluates red flags and determines escalation level

### Data Flow
```
Voice Input → STT (Sarvam) → RAG Pipeline (Azure OpenAI + Knowledge Base) → Safety Validation → TTS (Sarvam) → Voice Output
Text Input → RAG Pipeline → Safety Validation → Text Output
```

### Key Components
- **Health Knowledge Retrieval**: `app/core/health_retriever.py` - searches knowledge base with context
- **LLM Service**: `app/core/llm_service.py` - Azure OpenAI integration with prompt engineering
- **Voice Service**: `app/core/voice_service.py` - Sarvam AI wrapper for STT/TTS
- **Safety Validator**: `app/core/safety_validator.py` - content safety checks, red-flag detection

## Development Commands

### Backend (FastAPI)
```bash
cd 6_MVP_Development/backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Run tests
pytest tests/ --cov=app

# View API documentation
# http://localhost:8000/docs (Swagger UI)
# http://localhost:8000/redoc (ReDoc)
```

### Frontend (React + TypeScript)
```bash
cd 6_MVP_Development/frontend

# Install dependencies
npm install

# Run development server
npm run dev
# Opens at http://127.0.0.1:3000 by default

# Build for production
npm run build

# Preview production build
npm run preview
```

### Full Stack (Docker Compose)
```bash
# From project root
cd 6_MVP_Development
docker compose up -d

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop services
docker compose down
```

## Project Structure

### Backend (`6_MVP_Development/backend/`)
```
app/
├── api/v1/              # API route handlers
│   ├── router_chat.py   # Text chat endpoints
│   ├── router_voice.py  # Voice endpoints (STT/TTS)
│   ├── router_ocr.py    # OCR for prescription images (future)
│   └── router_queue.py  # Queue management (future)
├── core/                # Core business logic
│   ├── agents.py        # Three-agent pipeline
│   ├── config.py        # Configuration management
│   ├── health_retriever.py  # Knowledge base search
│   ├── llm_service.py   # Azure OpenAI integration
│   ├── voice_service.py # Sarvam AI integration
│   └── safety_validator.py  # Safety checks
├── models/
│   ├── schemas.py       # Pydantic models (API contracts)
│   └── database.py      # SQLAlchemy ORM models
├── services/            # Business logic services
├── database/
│   └── connection.py    # Database connection pooling
└── main.py             # FastAPI app entry point
```

### Frontend (`6_MVP_Development/frontend/`)
```
src/
├── components/
│   └── Layout/          # Header, Sidebar
├── pages/
│   ├── HomePage.tsx     # Welcome screen
│   ├── ChatPage.tsx     # Text chat interface
│   ├── VoicePage.tsx    # Voice recording interface
│   ├── EmergencyPage.tsx    # Emergency escalation
│   ├── HistoryPage.tsx  # Conversation history
│   └── SettingsPage.tsx # Language selection
├── services/
│   ├── api.ts           # Backend API client
│   └── mockApi.ts       # Mock data for development
├── context/
│   └── AppContext.tsx   # Global state (language, session)
├── data/
│   ├── healthTopics.ts  # Health topic stubs
│   └── i18n.ts          # Hindi/Tamil/Bengali translations
└── types.ts             # TypeScript interfaces
```

## Important Constraints

### Safety and Ethics
- **Never provide definitive diagnosis** - always route to clinicians for diagnosis
- **Red-flag detection required** - chest pain, suicide ideation, severe symptoms must trigger escalation
- **Source-grounded answers only** - responses must cite knowledge base, no hallucinations
- **Age-appropriate content** - different guidance for children vs adults
- **Privacy by design** - no PII in logs, audit trails for compliance

### Language Support
- **Primary**: Hindi
- **Phase 2**: Tamil, Bengali
- **Future**: Marathi, Kannada, Telugu
- All UI strings must support i18n (`6_MVP_Development/frontend/src/data/i18n.ts`)
- Voice models are language-specific (Sarvam AI)

### Performance Targets
- Chat response: < 2 seconds (p99)
- Voice processing: < 3 seconds (STT + response + TTS)
- Concurrent users: 1000+ (Azure)
- API uptime: 99.5%

### MVP Scope Exclusions
- Image attachment for prescriptions/symptoms (excluded unless separate secure upload approved)
- Telemedicine integration (future)
- Health record storage (future)
- Appointment scheduling (future)

## Configuration

### Environment Variables

Backend (`.env` in `6_MVP_Development/backend/`):
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/swasthya_db
REDIS_URL=redis://localhost:6379/0
SARVAM_API_KEY=your_sarvam_api_key
AZURE_OPENAI_KEY=your_openai_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
ENVIRONMENT=development
DEBUG=True
SECRET_KEY=your-secret-key
LOG_LEVEL=DEBUG
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Frontend (`.env` in `6_MVP_Development/frontend/`):
```bash
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
```

## Testing

### Backend Tests
```bash
cd 6_MVP_Development/backend
pytest tests/test_api.py -v
```

### Frontend Tests
```bash
cd 6_MVP_Development/frontend
npm test
```

## Documentation

Key documentation files in `6_MVP_Development/`:
- **ARCHITECTURE.md** - System design, data flow, tech stack
- **SETUP.md** - Complete development environment setup
- **FEATURES.md** - MVP feature specifications with acceptance criteria
- **PROJECT_STRUCTURE.md** - Detailed folder organization
- **WIREFRAMES.md** - UI/UX mockups and design system
- **DEPLOYMENT.md** - Azure deployment guide with IaC

## API Endpoints

### Core Endpoints
- `POST /api/v1/consult` - Voice consultation (audio file + language)
- `POST /api/v1/chat` - Text chat (message + language)
- `POST /api/v1/voice/transcribe` - Audio to text
- `POST /api/v1/voice/synthesize` - Text to audio
- `GET /api/v1/health` - Health check

### Request/Response Format
```json
POST /api/v1/chat
{
  "session_id": "uuid",
  "message": "मुझे खांसी है",
  "language": "hi",
  "user_context": {"age_group": "adults"}
}

Response:
{
  "id": "msg_001",
  "status": "success",
  "response": "खांसी के कारण...",
  "safety_level": "safe",
  "escalation_recommended": false,
  "metadata": {"language": "hi", "processing_time_ms": 450}
}
```

## Common Development Patterns

### Adding a New API Endpoint
1. Create route handler in `backend/app/api/v1/router_*.py`
2. Define request/response schemas in `backend/app/models/schemas.py`
3. Implement business logic in `backend/app/services/` or `backend/app/core/`
4. Add tests in `backend/tests/`
5. Register router in `backend/app/main.py`

### Adding a New Frontend Page
1. Create page component in `frontend/src/pages/`
2. Add route in `frontend/src/App.tsx`
3. Update navigation in `frontend/src/components/Layout/Sidebar.tsx`
4. Add i18n strings in `frontend/src/data/i18n.ts` for all languages

### Working with Voice
- Audio files temporarily stored in `backend/app/temp/` (auto-cleanup)
- Use `.webm` format for browser compatibility
- Language code must match Sarvam AI supported languages

## Troubleshooting

### Backend Issues
- **Port 8000 in use**: `lsof -i :8000` then `kill -9 <PID>`
- **Database connection refused**: Ensure PostgreSQL running (`sudo systemctl status postgresql`)
- **Import errors**: Activate venv and verify `pip list | grep fastapi`

### Frontend Issues
- **CORS errors**: Check `CORS_ORIGINS` in backend `.env`
- **API connection failed**: Verify backend is running at `http://localhost:8000/api/v1/health`
- **Build errors**: Clear cache with `npm cache clean --force` and reinstall

### Docker Issues
- **Container won't start**: Check logs with `docker compose logs <service>`
- **Database migration failed**: Run `docker compose exec backend alembic upgrade head`

## Security Considerations

- All health queries are logged for compliance (audit trail)
- User data encrypted in transit (TLS 1.3) and at rest (AES-256)
- API rate limiting: 100 requests/minute per session
- Input validation on all endpoints (XSS prevention, SQL injection prevention)
- Azure Content Safety API integration for harmful content detection

## Git Workflow

Current branch: `main`
Main branch for PRs: `main`

Typical workflow:
1. Create feature branch: `git checkout -b feat/chat-interface`
2. Make changes and test locally
3. Run tests before committing
4. Commit with descriptive message
5. Push and create PR for review

## Additional Resources

- [FastAPI Official Docs](https://fastapi.tiangolo.com/)
- [React Official Docs](https://react.dev/)
- [Azure Container Apps Docs](https://learn.microsoft.com/azure/container-apps/)
- [Sarvam AI Voice API](https://sarvam.ai/docs)
- Root README.md for product context and vision
