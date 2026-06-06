# SwasthyaMitra AI — Development Environment Setup

## Prerequisites

- **OS**: Windows 10+, macOS 11+, or Linux (Ubuntu 20.04+)
- **RAM**: 8GB minimum, 16GB recommended
- **Disk**: 20GB free space
- **Git**: v2.30+
- **Docker**: v20.10+ (optional for containerized setup)

---

## Part 1: Initial Setup

### Step 1.1: Clone the Repository

```bash
git clone https://github.com/barundutta0706/CAPSTONE-MASAi-Project-2026.git
cd swasthyamitra-ai
```

### Step 1.2: Create Environment Files

```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment  
cp frontend/.env.example frontend/.env

# Deployment environment (Azure)
cp deployment/.env.example deployment/.env
```

### Step 1.3: Fill in Environment Variables

**backend/.env**
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/swasthya_db
REDIS_URL=redis://localhost:6379/0

# Azure Services
AZURE_SPEECH_KEY=your_speech_key
AZURE_SPEECH_REGION=eastus
AZURE_OPENAI_KEY=your_openai_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/

# Application
ENVIRONMENT=development
DEBUG=True
SECRET_KEY=your-secret-key-here
LOG_LEVEL=DEBUG

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:8000
```

**frontend/.env**
```bash
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
```

---

## Part 2: Backend Setup (Python + FastAPI)

### Step 2.1: Install Python

**Windows:**
```powershell
# Download from python.org or use Windows Package Manager
winget install Python.Python.3.11

# Verify installation
python --version  # Should show 3.11.x
```

**macOS:**
```bash
brew install python@3.11
python3 --version
```

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install python3.11 python3.11-venv python3-pip
python3.11 --version
```

### Step 2.2: Create Virtual Environment

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate

# Verify activation (prompt should show (venv))
```

### Step 2.3: Install Dependencies

```bash
# Install core dependencies
pip install -r requirements.txt

# Install development dependencies (testing, linting)
pip install -r requirements-dev.txt

# Verify key packages
pip list | grep -E "fastapi|sqlalchemy|pydantic"
```

**requirements.txt** (Backend Dependencies)
```
# Web Framework
fastapi==0.104.0
uvicorn==0.24.0
python-multipart==0.0.6

# Database
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
alembic==1.12.1

# Azure Services
azure-cognitiveservices-speech==1.33.1
openai==1.3.0

# Data Processing
pydantic==2.5.0
pydantic-settings==2.1.0
python-dotenv==1.0.0

# Caching
redis==5.0.1

# Utilities
requests==2.31.0
aiofiles==23.2.1
python-jose==3.3.0
passlib==1.7.4
bcrypt==4.1.1

# Logging & Monitoring
python-json-logger==2.0.7
```

### Step 2.4: Set Up Database

```bash
# Install PostgreSQL (local development)
# Windows: https://www.postgresql.org/download/windows/
# macOS: brew install postgresql
# Linux: sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
# Windows: Services app or `pg_ctl start`
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Create database
createdb swasthya_db

# Run migrations
cd backend
alembic upgrade head
```

### Step 2.5: Set Up Redis (Optional but Recommended)

```bash
# Windows: Use Docker or WSL
docker run -d -p 6379:6379 redis:latest

# macOS:
brew install redis
redis-server

# Linux:
sudo apt install redis-server
redis-server
```

### Step 2.6: Run Backend Server

```bash
cd backend

# Activate venv (if not already active)
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Start FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Output should show:
# Uvicorn running on http://127.0.0.1:8000
# API docs at http://127.0.0.1:8000/docs
```

### Step 2.7: Test Backend

```bash
# Open in browser or use curl
curl http://localhost:8000/api/v1/health

# Expected response:
# {"status": "healthy", "version": "0.1.0"}

# View API documentation
# Visit: http://localhost:8000/docs  (Swagger UI)
# Visit: http://localhost:8000/redoc (ReDoc)
```

---

## Part 3: Frontend Setup (React + TypeScript)

### Step 3.1: Install Node.js

**Windows:**
```powershell
winget install OpenJS.NodeJS
node --version  # v18.18.0+
npm --version   # v9.8.0+
```

**macOS:**
```bash
brew install node
node --version
```

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 3.2: Install Dependencies

```bash
cd frontend

# Install packages
npm install

# Verify key packages installed
npm list react react-dom typescript
```

**package.json** (Frontend Dependencies)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "typescript": "^5.3.0",
    "@types/react": "^18.2.0",
    "@types/node": "^20.10.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0"
  }
}
```

### Step 3.3: Run Frontend

```bash
cd frontend

# Start development server
npm run dev

# Output should show:
# Local: http://localhost:3000
# Network: http://192.168.x.x:3000
```

### Step 3.4: MVP React Scaffold Notes

The current interactive scaffold lives in `6_MVP_Development/frontend` and uses local mock APIs first.

```bash
cd 6_MVP_Development/frontend
npm install
npm run dev
```

Open the Vite URL, usually `http://127.0.0.1:3000`.

Current scaffold assumptions:
- Image attachment is excluded from MVP
- Hindi, Tamil, and Bengali copy uses placeholders
- Chat, voice transcription, health guidance, and hospital lookup are mocked locally

---

## Part 4: Docker Setup (Alternative to Local Install)

### Step 4.1: Install Docker

```bash
# Windows: https://www.docker.com/products/docker-desktop
# macOS: https://www.docker.com/products/docker-desktop
# Linux: https://docs.docker.com/engine/install/ubuntu/

docker --version  # Should show v20.10+
docker compose --version  # Should show v2.0+
```

### Step 4.2: Run Full Stack with Docker Compose

```bash
# From project root
docker compose up -d

# View running containers
docker compose ps

# Expected output:
# CONTAINER             SERVICE       STATUS
# swasthya-api          backend       Up (port 8000)
# swasthya-frontend     frontend      Up (port 3000)
# swasthya-postgres     postgres      Up (port 5432)
# swasthya-redis        redis         Up (port 6379)
```

### Step 4.3: Verify Services

```bash
# Backend API
curl http://localhost:8000/api/v1/health

# Frontend
open http://localhost:3000  # or xdg-open on Linux

# View logs
docker compose logs -f backend  # Follow logs
```

### Step 4.4: Docker Compose File

**docker-compose.yml**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: swasthya-postgres
    environment:
      POSTGRES_DB: swasthya_db
      POSTGRES_USER: swasthya_user
      POSTGRES_PASSWORD: dev_password_change_me
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U swasthya_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: swasthya-redis
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: swasthya-api
    environment:
      DATABASE_URL: postgresql://swasthya_user:dev_password_change_me@postgres:5432/swasthya_db
      REDIS_URL: redis://redis:6379/0
      ENVIRONMENT: development
    ports:
      - "8000:8000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend/app:/app/app  # Live reload
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: swasthya-frontend
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://localhost:8000
    depends_on:
      - backend
    volumes:
      - ./frontend/src:/app/src  # Live reload

volumes:
  postgres_data:

networks:
  default:
    name: swasthya-network
```

---

## Part 5: Database Setup

### Step 5.1: Create Initial Schema

```bash
cd backend

# Generate new migration
alembic revision --autogenerate -m "Create initial schema"

# Apply migrations
alembic upgrade head
```

### Step 5.2: Seed Sample Data

```bash
python -c "from app.database.seeds import seed_health_kb; seed_health_kb()"
```

---

## Part 6: IDE Setup (VS Code)

### Step 6.1: Install Extensions

```json
{
  "extensions": [
    "ms-python.python",           // Python support
    "ms-python.vscode-pylance",   // Python language server
    "ms-vscode.makefile-tools",   // Make support
    "esbenp.prettier-vscode",     // Code formatter
    "dbaeumer.vscode-eslint",     // ESLint
    "ms-vscode-remote.remote-containers",  // Docker dev containers
    "thunder-client.thunder-client",       // API testing
    "ms-azuretools.vscode-docker" // Docker support
  ]
}
```

### Step 6.2: VS Code Settings

**.vscode/settings.json**
```json
{
  "[python]": {
    "editor.defaultFormatter": "ms-python.python",
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
      "source.fixAll.eslint": true
    }
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true
  },
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "python.testing.pytestEnabled": true,
  "python.testing.pytestArgs": ["backend/tests"],
  "files.exclude": {
    "**/__pycache__": true,
    "**/node_modules": true,
    "**/.pytest_cache": true
  }
}
```

---

## Part 7: Running Tests

### Backend Tests

```bash
cd backend

# Run pytest
pytest tests/

# With coverage
pytest tests/ --cov=app --cov-report=html

# Watch mode (re-run on changes)
pytest-watch tests/
```

### Frontend Tests

```bash
cd frontend

# Run Jest tests
npm test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

---

## Part 8: Common Issues & Troubleshooting

| Issue | Solution |
|-------|----------|
| **Port 8000 already in use** | `lsof -i :8000` then `kill -9 <PID>` or change port |
| **PostgreSQL connection refused** | Ensure PostgreSQL is running: `sudo systemctl status postgresql` |
| **Python venv not activating** | Check path: `which python` should show venv path |
| **npm install fails** | Clear cache: `npm cache clean --force` then retry |
| **CORS errors** | Check `CORS_ORIGINS` in backend `.env` |
| **Azure API errors** | Verify keys in `.env` and check quota in Azure portal |

---

## Part 9: Next Steps

1. ✅ Complete environment setup
2. ⬜ Run `npm run dev` (frontend) + `uvicorn...` (backend)
3. ⬜ Create first feature branch: `git checkout -b feat/chat-interface`
4. ⬜ Start building components
5. ⬜ Run tests locally before committing
6. ⬜ Push to GitHub and create PR for review

---

## Useful Commands Reference

```bash
# Backend
cd backend
source venv/bin/activate         # Activate venv
deactivate                       # Deactivate venv
pip install -r requirements.txt  # Install deps
uvicorn app.main:app --reload   # Run server
pytest tests/                   # Run tests

# Frontend
cd frontend
npm install                     # Install deps
npm start                       # Dev server
npm test                        # Run tests
npm run build                   # Production build

# Docker
docker compose up -d            # Start all services
docker compose down             # Stop all services
docker compose logs -f          # View logs
docker compose ps               # List running containers
```

---

## Documentation Files

After setup, refer to:
- **API.md** - API endpoints & request/response examples
- **FEATURES.md** - Core features specifications
- **DATABASE.md** - Schema & queries
- **TESTING.md** - Testing strategy
- **DEPLOYMENT.md** - Deploy to Azure
