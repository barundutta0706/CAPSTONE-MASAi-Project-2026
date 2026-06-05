# SwasthyaMitra AI — System Architecture

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      User Layer                                  │
│  ┌─────────────────┐         ┌─────────────────┐                │
│  │  Voice Input    │         │  Chat Interface │                │
│  │  (Web Audio API)│         │  (React Chat UI)│                │
│  └────────┬────────┘         └────────┬────────┘                │
└───────────┼──────────────────────────┼────────────────────────┘
            │                          │
            └──────────────┬───────────┘
                           │
            ┌──────────────┴──────────────────┐
            │   API Gateway / Load Balancer   │
            └──────────────┬──────────────────┘
                           │
┌──────────────────────────┼──────────────────────────┐
│         Application Layer (Backend)                │
│  ┌────────────────────────────────────────────┐  │
│  │        FastAPI Application Server          │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │  Health Info Retrieval Service       │ │  │
│  │  │  - Knowledge Base Query Engine       │ │  │
│  │  │  - Context-based Answering           │ │  │
│  │  │  - Safety & Compliance Checks        │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │  Language Processing Pipeline         │ │  │
│  │  │  - Text Preprocessing                │ │  │
│  │  │  - Language Detection & Switching    │ │  │
│  │  │  - Translation Layer (optional)      │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │  Voice Processing                    │ │  │
│  │  │  - Speech-to-Text (Azure Speech)     │ │  │
│  │  │  - Text-to-Speech (Azure Speech)     │ │  │
│  │  │  - Voice Language Support            │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  │  ┌──────────────────────────────────────┐ │  │
│  │  │  AI/LLM Integration Layer             │ │  │
│  │  │  - Prompt Engineering                │ │  │
│  │  │  - Response Generation               │ │  │
│  │  │  - Safety Filtering                  │ │  │
│  │  └──────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼────────┐ ┌──────▼──────┐ ┌────────▼────────┐
│   Database     │ │ Cache Layer │ │  External APIs  │
│                │ │ (Redis)     │ │                 │
│ ┌────────────┐ │ │             │ │ ┌──────────────┐│
│ │ Health KB  │ │ │ Session     │ │ │Azure Speech  ││
│ │ Metadata   │ │ │ Cache       │ │ │Services      ││
│ │ User Data  │ │ │ Query Cache │ │ ├──────────────┤│
│ │ Logs       │ │ │             │ │ │Azure OpenAI  ││
│ └────────────┘ │ │             │ │ │(LLM)         ││
└────────────────┘ └─────────────┘ │ ├──────────────┤│
                                    │ │Health APIs   ││
                                    │ │(External)    ││
                                    └──────────────────┘
```

## 2. Data Flow

### Text Chat Flow
```
User Input (Text)
    ↓
Language Detection
    ↓
Intent Recognition
    ↓
Health Knowledge Query
    ↓
LLM Response Generation (Context + Question + Guidelines)
    ↓
Safety Validation
    ↓
Response Formatting
    ↓
User Output
```

### Voice Chat Flow
```
Voice Input (Audio)
    ↓
Speech-to-Text (Azure Speech Services)
    ↓
Text Processing (Language Detection + Cleanup)
    ↓
[Same as Text Chat Flow Above]
    ↓
Text-to-Speech (Azure Speech Services)
    ↓
Voice Output (Audio)
```

## 3. Core Components

### 3.1 Frontend (React/TypeScript)
- **Chat Interface**: Text input with message history
- **Voice Interface**: Record/playback with visual feedback
- **Language Selector**: Toggle between Hindi, Tamil, Bengali
- **Health Info Cards**: Display formatted health guidance
- **Emergency Alert**: Prominent escalation button

### 3.2 Backend (FastAPI/Python)
- **API Endpoints**:
  - `POST /api/v1/chat` - Text input processing
  - `POST /api/v1/voice/transcribe` - Audio to text
  - `POST /api/v1/voice/synthesize` - Text to audio
  - `GET /api/v1/health-info/{query}` - Health knowledge query
  - `POST /api/v1/sessions` - Session management
  
### 3.3 Data Layer (PostgreSQL)
- **Health Knowledge Base** (text search, vector embeddings)
- **User Sessions** (conversation history)
- **Audit Logs** (compliance, safety tracking)
- **Language Support** (translations, culturally appropriate phrasing)

### 3.4 External Services
- **Azure Speech Services**: Speech-to-text, text-to-speech
- **Azure OpenAI**: GPT for response generation
- **Azure Cognitive Search**: Health knowledge base search
- **Azure Application Insights**: Monitoring & logging

## 4. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | React 18 + TypeScript | Modern, component-based, good for real-time UI |
| **Backend** | Python 3.11 + FastAPI | Great for ML/AI, async support, easy deployment |
| **Database** | PostgreSQL | ACID compliance, JSON support, vector search |
| **Cache** | Redis | Session management, query caching |
| **Voice** | Azure Speech Services | Multi-language, offline support planned |
| **LLM** | Azure OpenAI | Reliable, enterprise-grade |
| **Containerization** | Docker | Local dev consistency, production deployment |
| **IaC** | Bicep/Terraform | Infrastructure as code for Azure |

## 5. API Contract

### Request/Response Examples

**Chat Endpoint**
```json
POST /api/v1/chat

Request:
{
  "session_id": "uuid",
  "message": "मुझे खांसी है",
  "language": "hi",
  "user_context": {
    "age_group": "adults",
    "region": "rural"
  }
}

Response:
{
  "id": "msg_uuid",
  "status": "success",
  "response": "खांसी के कारण...",
  "safety_level": "safe",
  "escalation_recommended": false,
  "metadata": {
    "language": "hi",
    "processing_time_ms": 450
  }
}
```

## 6. Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│              Azure Deployment (Production)             │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Azure Container Apps (Backend + Frontend)     │  │
│  │  - Auto-scaling based on requests              │  │
│  │  - Zero-downtime deployments                   │  │
│  └─────────────────────────────────────────────────┘  │
│                     │                                  │
│  ┌──────────────────┼──────────────────┐              │
│  │                  │                  │              │
│  ▼                  ▼                  ▼              │
│┌─────────┐    ┌──────────┐      ┌──────────────┐    │
││PostgreSQL    │ Redis    │      │ Blob Storage │    │
││(Managed)     │(Managed) │      │(Health Docs) │    │
│└─────────┘    └──────────┘      └──────────────┘    │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Application Insights (Monitoring & Logs)       │  │
│  │  - Performance metrics                          │  │
│  │  - Error tracking                               │  │
│  │  - User behavior analysis                       │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
└────────────────────────────────────────────────────────┘
```

## 7. Security & Compliance

- **Data Encryption**: TLS 1.3 in transit, AES-256 at rest
- **Authentication**: OAuth 2.0 / Entra ID (for future team members)
- **API Rate Limiting**: 100 requests/minute per session
- **Input Validation**: XSS prevention, SQL injection prevention
- **Health Data Privacy**: Compliant with local healthcare data laws
- **Audit Logging**: All health queries logged for compliance
- **Content Safety**: Azure Content Safety API integration

## 8. Scalability Considerations

- **Horizontal Scaling**: Container-based deployment allows easy scaling
- **Caching Strategy**: Redis for session state and frequent queries
- **Database Indexing**: Optimized for health knowledge search
- **Vector Embeddings**: Semantic search for health info retrieval
- **Load Balancing**: Azure Load Balancer for traffic distribution
- **CDN**: Azure Front Door for global distribution

## 9. Performance Targets (MVP)

- **Chat Response Time**: < 2 seconds (p99)
- **Voice Processing**: < 3 seconds (speech-to-text + response + synthesis)
- **Concurrent Users**: 100-500 (local dev), 1000+ (Azure)
- **API Uptime**: 99.5%
- **Response Accuracy**: 95%+ for safe health guidance
