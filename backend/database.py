from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# Railway (and most cloud providers) inject DATABASE_URL as postgres://...
# SQLAlchemy requires postgresql+psycopg2://, so we fix the scheme.
_raw_url = os.getenv("DATABASE_URL", "")

if _raw_url.startswith("postgres://"):
    DATABASE_URL = _raw_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif _raw_url.startswith("postgresql://"):
    DATABASE_URL = _raw_url.replace("postgresql://", "postgresql+psycopg2://", 1)
else:
    # Local dev: SQLite
    DB_PATH = os.path.join(os.path.dirname(__file__), "mmat.db")
    DATABASE_URL = f"sqlite:///{DB_PATH}"

_is_sqlite = DATABASE_URL.startswith("sqlite")
_engine_kwargs = {"connect_args": {"check_same_thread": False}} if _is_sqlite else {}

engine = create_engine(DATABASE_URL, **_engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
