from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from app.database.connection import engine, Base
from app.api.v1 import router_chat, router_voice

load_dotenv()

# Initialize tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SwasthyaMitra AI MVP",
    description="Backend API for SwasthyaMitra AI MVP",
    version="0.1.0"
)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:8000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(router_chat.router, prefix="/api/v1")
app.include_router(router_voice.router, prefix="/api/v1")

@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "version": "0.1.0"}
