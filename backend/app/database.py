import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.engine import URL

load_dotenv()

def _required_environment(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def _database_port() -> int:
    value = os.getenv("DB_PORT", "3306")
    try:
        port = int(value)
    except ValueError as error:
        raise RuntimeError("DB_PORT must be an integer") from error
    if not 1 <= port <= 65535:
        raise RuntimeError("DB_PORT must be between 1 and 65535")
    return port


def _database_echo() -> bool:
    return os.getenv("DB_ECHO", "false").strip().lower() in {"1", "true", "yes", "on"}


DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=_required_environment("DB_USER"),
    password=_required_environment("DB_PASSWORD"),
    host=_required_environment("DB_HOST"),
    port=_database_port(),
    database=_required_environment("DB_NAME")
)

engine = create_engine(DATABASE_URL, echo=_database_echo(), pool_pre_ping=True, pool_recycle=1800)
SessionLocal = sessionmaker( autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()