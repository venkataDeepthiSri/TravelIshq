from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from sqlalchemy import text
from app.routes import dashboard
from app.routes import destinations
from app.routes import attractions
from app.routes import hotels
from app.routes import restaurants
from app.routes import transport
from app.routes import trips
from app.routes import estimates
from app.routes import itineraries
from app.routes import expenses
from app.routes import auth
from app.routes import bookings
from app.database import engine, Base
from app.models import (
    User,
    Destination,
    Attraction,
    Hotel,
    Restaurant,
    Transport,
    Trip,
    Itinerary,
    TripExpense
)

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Travelishq API",
    description="Your complete travel planning companion",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(destinations.router)
app.include_router(attractions.router)
app.include_router(hotels.router)
app.include_router(restaurants.router)
app.include_router(transport.router)
app.include_router(trips.router)
app.include_router(itineraries.router)
app.include_router(expenses.router)
app.include_router(auth.router)
app.include_router(bookings.router)
app.include_router(estimates.router)
app.include_router(dashboard.router)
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
