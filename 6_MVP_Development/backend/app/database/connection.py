import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool

# Get DATABASE_URL from environment, default to SQLite for local dev
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./swasthyamitra.db")

# Create SQLAlchemy engine with connection pooling
if DATABASE_URL.startswith("sqlite"):
    # SQLite configuration with StaticPool for single-file compatibility
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        echo=False  # Set to True for SQL query debugging
    )
else:
    # PostgreSQL configuration with connection pooling
    engine = create_engine(
        DATABASE_URL,
        pool_size=10,  # Maximum number of database connections
        max_overflow=20,  # Maximum overflow beyond pool_size
        pool_pre_ping=True,  # Verify connections before using
        pool_recycle=3600,  # Recycle connections after 1 hour
        echo=False
    )

# Create SessionLocal class for database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Create declarative Base class for ORM models
Base = declarative_base()


def get_db():
    """
    Dependency function to get database session.
    Usage in FastAPI:
        @app.get("/endpoint")
        def endpoint(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Initialize database - create all tables.
    Called on application startup.
    """
    Base.metadata.create_all(bind=engine)


def check_db_health():
    """
    Health check query to verify database connection.
    Returns True if healthy, False otherwise.
    """
    db = None
    try:
        from sqlalchemy import text
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        return True
    except Exception as e:
        import logging
        logging.error(f"Database health check failed: {e}")
        return False
    finally:
        # CRITICAL: Always close connection even on error
        if db:
            db.close()
