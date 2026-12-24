from sqlalchemy import ( Column, Integer, String, Text, Float, Boolean, Date, DateTime, ForeignKey, Time, JSON )
from sqlalchemy.sql import func
from app.database import Base


# 1. USERS
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="customer", server_default="customer")
    created_at = Column(DateTime, server_default=func.now())


# 2. DESTINATIONS
class Destination(Base):
    __tablename__ = "destinations"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(150), nullable=False, unique=True, index=True)
    name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False)
    district = Column(String(100))
    state = Column(String(100))
    country = Column(String(100), default="India")
    category = Column(String(100))
    type = Column(String(50))
    description = Column(Text)
    details = Column(Text)
    location = Column(String(300))
    image_url = Column(String(500))
    best_time_to_visit = Column(String(150))
    best_season = Column(String(150))
    average_budget = Column(Float)
    specialties = Column(JSON, default=list)
    nearby = Column(JSON, default=list)
    created_at = Column(DateTime, server_default=func.now())


# 3. ATTRACTIONS
class Attraction(Base):
    __tablename__ = "attractions"

    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(150), nullable=False)
    category = Column(String(100))
    description = Column(Text)
    entry_fee = Column(Float, default=0)
    opening_time = Column(Time)
    closing_time = Column(Time)
    estimated_visit_hours = Column(Float)
    address = Column(String(300))
    latitude = Column(Float)
    longitude = Column(Float)
    image_url = Column(String(500))


# 4. HOTELS
class Hotel(Base):
    __tablename__ = "hotels"

    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(150), nullable=False)
    category = Column(String(50))
    price_per_night = Column(Float)
    rating = Column(Float)
    address = Column(String(300))
    amenities = Column(Text)
    booking_url = Column(String(500))
    image_url = Column(String(500))


# 5. RESTAURANTS
class Restaurant(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(150), nullable=False)
    cuisine = Column(String(100))
    average_cost = Column(Float)
    rating = Column(Float)
    is_vegetarian_friendly = Column(Boolean, default=False)
    address = Column(String(300))
    opening_hours = Column(String(150))
    image_url = Column(String(500))


# 6. TRANSPORT
class Transport(Base):
    __tablename__ = "transport"

    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    transport_type = Column(String(50), nullable=False)
    provider = Column(String(150))
    origin = Column(String(150))
    estimated_cost = Column(Float)
    duration = Column(String(100))
    booking_url = Column(String(500))


# 7. TRIPS
class Trip(Base):
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    destination_id = Column(Integer, ForeignKey("destinations.id", ondelete="CASCADE"), nullable=False)
    trip_name = Column(String(150))
    start_date = Column(Date)
    end_date = Column(Date)
    number_of_travellers = Column(Integer, default=1)
    total_budget = Column(Float)
    interests = Column(Text)
    created_at = Column(DateTime, server_default=func.now())


# 8. ITINERARIES
class Itinerary(Base):
    __tablename__ = "itineraries"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column(Integer, ForeignKey("trips.id", ondelete="CASCADE"), nullable=False)
    day_number = Column(Integer, nullable=False)
    activity_name = Column(String(200), nullable=False)
    activity_type = Column(String(50))
    description = Column(Text)
    scheduled_time = Column(Time)
    estimated_cost = Column(Float, default=0)
    address = Column(String(300))
    sequence_number = Column(Integer, default=1)


# 9. TRIP EXPENSES
class TripExpense(Base):
    __tablename__ = "trip_expenses"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column( Integer, ForeignKey("trips.id", ondelete="CASCADE"), nullable=False )
    category = Column(String(100), nullable=False)
    description = Column(String(250))
    amount = Column(Float, nullable=False)
    expense_date = Column(Date)
    created_at = Column(DateTime, server_default=func.now())


# 10. BOOKINGS
class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column( Integer, ForeignKey("trips.id", ondelete="CASCADE"), nullable=False )
    booking_type = Column(String(50), nullable=False)
    # hotel, transport, attraction
    item_id = Column(Integer, nullable=False)
    # ID of the selected hotel, transport or attraction
    booking_reference = Column( String(50), unique=True, nullable=False, index=True )
    booking_date = Column(Date, nullable=False)
    start_date = Column(Date)
    end_date = Column(Date)
    number_of_people = Column(Integer, default=1)
    total_amount = Column(Float, nullable=False)
    status = Column( String(30), nullable=False, default="pending", server_default="pending" )
    # pending, confirmed, cancelled
    created_at = Column(DateTime, server_default=func.now())