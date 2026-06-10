from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# For SQLite, check_same_thread should be False
is_sqlite = settings.DATABASE_URL.startswith("sqlite")

connect_args = {}
if is_sqlite:
    connect_args = {"check_same_thread": False}

# SQLite fallback if PostgreSQL driver psycopg2 is missing on user system
db_url = settings.DATABASE_URL
try:
    if not is_sqlite:
        import psycopg2
except ImportError:
    # psycopg2 missing, fallback to SQLite for local development sandbox
    db_url = "sqlite:///./swasthyamitra.db"
    connect_args = {"check_same_thread": False}

engine = create_engine(db_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Database session dependency for routing context."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
