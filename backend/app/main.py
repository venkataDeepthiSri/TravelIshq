import os
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from sqlalchemy import text
from app.routes import (
    dashboard, destinations, attractions, hotels, restaurants, transport, 
    trips, estimates, itineraries, expenses, auth, bookings
)
from app.database import engine, Base, SessionLocal
from app.models.entities import User
from app.utils.security import hash_password

# Create database tables
Base.metadata.create_all(bind=engine)

def ensure_admin():
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")
    name = os.getenv("ADMIN_NAME")
    if not email and not password:
        return
    if not email or not password:
        raise RuntimeError("ADMIN_EMAIL and ADMIN_PASSWORD must be set together")
    if len(password) < 8:
        raise RuntimeError("ADMIN_PASSWORD must be at least 8 characters")
    with SessionLocal() as db:
        admin = db.query(User).filter(User.email == email.strip().lower()).first()
        if admin:
            if admin.role != "admin":
                admin.role = "admin"
                db.commit()
            return
        db.add(User(
            name=name.strip() or "Administrator", email=email.strip().lower(),
            password_hash=hash_password(password), role="admin"
        ))
        db.commit()

ensure_admin()

app = FastAPI(
    title="Travelishq API",
    description="Your complete travel planning companion",
    version="1.0.0"
)

cors_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if origin.strip() ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

routers = [
    destinations.router, attractions.router, hotels.router, restaurants.router, transport.router, trips.router, 
    itineraries.router, expenses.router, auth.router, bookings.router, estimates.router, dashboard.router
]

for router in routers:
    app.include_router(router)

@app.get("/")
def home():
    return {
        "message": "Welcome to Travelishq!",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Travelishq"
    }

@app.get("/test-db")
def test_database():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT DATABASE()"))
        database_name = result.scalar()
    return {
        "status": "success",
        "database": database_name
    }