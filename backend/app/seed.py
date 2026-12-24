from datetime import date, time
from pwdlib import PasswordHash
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session
from app.database import Base, SessionLocal, engine
from app.models.entities import ( 
    Attraction, Booking, Destination, Hotel, Itinerary, Restaurant, Transport, Trip, TripExpense, User 
)


DESTINATIONS = [
    {
        "slug": "warangal-fort",
        "name": "Warangal Fort",
        "city": "Warangal",
        "district": "Warangal",
        "state": "Telangana",
        "category": "Historic Fort",
        "type": "Forts",
        "description": "Explore the legacy of the Kakatiya dynasty.",
        "details": "A monumental reminder of Kakatiya power, the fort brings together carved gateways, open courtyards and a landscape shaped by centuries of history.",
        "location": "Warangal, Telangana",
        "image_url": "/images/warangal-fort.jpg",
        "specialties": ["Kakatiya architecture", "Stone gateways", "Open-air heritage walk"],
        "nearby": ["Bhadrakali Temple", "Kakatiya Musical Garden", "Thousand Pillar Temple"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 2200
    },
    {
        "slug": "golconda",
        "name": "Golconda",
        "city": "Hyderabad",
        "district": "Hyderabad",
        "state": "Telangana",
        "category": "Monument",
        "type": "Forts",
        "description": "Discover the historic heart of Hyderabad.",
        "details": "Golconda's massive ramparts and acoustically ingenious halls reveal the scale and imagination of the Qutb Shahi kingdom.",
        "location": "Golconda, Hyderabad, Telangana",
        "image_url": "/images/golconda.jpg",
        "specialties": ["Qutb Shahi history", "Acoustic architecture", "Sunset views"],
        "nearby": ["Qutb Shahi Tombs", "Taramati Baradari", "Lumbini Park"],
        "best_season": "November to February",
        "best_time_to_visit": "November to February",
        "average_budget": 2800
    },
    {
        "slug": "lepakshi-temple",
        "name": "Lepakshi Temple",
        "city": "Anantapur",
        "district": "Anantapur",
        "state": "Andhra Pradesh",
        "category": "Temple",
        "type": "Temples",
        "description": "Experience remarkable Vijayanagara architecture.",
        "details": "A Vijayanagara-era shrine known for finely painted ceilings, sculptural detail and the celebrated hanging pillar.",
        "location": "Lepakshi, Andhra Pradesh",
        "image_url": "/images/lepakshi-temple.jpg",
        "specialties": ["Vijayanagara art", "Ceiling murals", "Hanging pillar"],
        "nearby": ["Veerabhadra Temple", "Jatayu Theme Park", "Papanasi Temples"],
        "best_season": "November to February",
        "best_time_to_visit": "November to February",
        "average_budget": 2300
    },
    {
        "slug": "gandikota",
        "name": "Gandikota",
        "city": "Kadapa",
        "district": "Kadapa",
        "state": "Andhra Pradesh",
        "category": "Fort & Nature",
        "type": "Nature",
        "description": "Explore the grand canyon of India.",
        "details": "Gandikota pairs a historic hill fort with dramatic gorge views, creating a rare meeting of architecture and landscape.",
        "location": "Gandikota, Andhra Pradesh",
        "image_url": "/images/gandikota.jpg",
        "specialties": ["Canyon views", "Hill fort", "Sunset photography"],
        "nearby": ["Belum Caves", "Mylavaram Dam", "Madhavaraya Temple"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 3000
    },
    {
        "slug": "thousand-pillar-temple",
        "name": "Thousand Pillar Temple",
        "city": "Hanamkonda",
        "district": "Warangal",
        "state": "Telangana",
        "category": "Temple",
        "type": "Temples",
        "description": "A Kakatiya-era shrine known for its sculpted pillars.",
        "details": "A calm, richly carved temple where Kakatiya craftsmanship is visible in every pillar and stone surface.",
        "location": "Hanamkonda, Warangal, Telangana",
        "image_url": "/images/thousand-pillar-temple.jpg",
        "specialties": ["Kakatiya sculpture", "Stone pillars", "Temple architecture"],
        "nearby": ["Warangal Fort", "Bhadrakali Temple", "Kakatiya Musical Garden"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 1800
    },
    {
        "slug": "pakala-lake",
        "name": "Pakala Lake",
        "city": "Pakala",
        "district": "Warangal",
        "state": "Telangana",
        "category": "Lake",
        "type": "Nature",
        "description": "A quiet lakeside landscape for slow, unhurried visits.",
        "details": "A peaceful natural escape surrounded by open skies, village scenery and gentle walking paths.",
        "location": "Pakala, Warangal, Telangana",
        "image_url": "/images/pakhal-lake.jpg",
        "specialties": ["Sunrise views", "Birdwatching", "Picnic landscapes"],
        "nearby": ["Warangal Fort", "Laknavaram Lake", "Ramappa Temple"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 1700
    },
    {
        "slug": "hyderabad-food-trail",
        "name": "Hyderabad Food Trail",
        "city": "Hyderabad",
        "district": "Hyderabad",
        "state": "Telangana",
        "category": "Local Cuisine",
        "type": "Food",
        "description": "Taste the layered flavours of the historic old city.",
        "details": "A relaxed culinary walk through neighbourhood favourites, aromatic biryani and traditional sweets.",
        "location": "Old City, Hyderabad, Telangana",
        "image_url": "/images/golconda.jpg",
        "specialties": ["Hyderabadi biryani", "Irani chai", "Traditional sweets"],
        "nearby": ["Charminar", "Mecca Masjid", "Laad Bazaar"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 2500
    },
    {
        "slug": "kalamkari-village",
        "name": "Kalamkari Art Village",
        "city": "Anantapur",
        "district": "Anantapur",
        "state": "Andhra Pradesh",
        "category": "Traditional Craft",
        "type": "Art & Craft",
        "description": "Meet the hands and stories behind Kalamkari art.",
        "details": "A sample artisan trail centred on hand-painted textiles, natural dyes and the techniques passed through families.",
        "location": "Anantapur, Andhra Pradesh",
        "image_url": "/images/lepakshi-temple.jpg",
        "specialties": ["Hand-painted textiles", "Natural dyes", "Artisan workshops"],
        "nearby": ["Lepakshi Temple", "Penukonda Fort", "Gooty Fort"],
        "best_season": "November to February",
        "best_time_to_visit": "November to February",
        "average_budget": 2100
    },
    {
        "slug": "kadapa-craft-market",
        "name": "Kadapa Craft Market",
        "city": "Kadapa",
        "district": "Kadapa",
        "state": "Andhra Pradesh",
        "category": "Local Craft",
        "type": "Art & Craft",
        "description": "Discover regional textiles and handmade keepsakes.",
        "details": "A compact market experience showcasing local makers, traditional patterns and everyday craft.",
        "location": "Kadapa, Andhra Pradesh",
        "image_url": "/images/gandikota.jpg",
        "specialties": ["Handloom textiles", "Local keepsakes", "Regional makers"],
        "nearby": ["Gandikota", "Madhavaraya Temple", "Bhagavan Mahavir Government Museum"],
        "best_season": "October to February",
        "best_time_to_visit": "October to February",
        "average_budget": 1900
    },
    {
        "slug": "belum-caves",
        "name": "Belum Caves",
        "city": "Kadapa",
        "district": "Kadapa",
        "state": "Andhra Pradesh",
        "category": "Caves",
        "type": "Nature",
        "description": "Walk through one of India's longest cave systems.",
        "details": "A dramatic underground landscape of chambers, passages and sculpted formations shaped over centuries.",
        "location": "Belum, Kadapa, Andhra Pradesh",
        "image_url": "/images/belum-caves.jpg",
        "specialties": ["Underground chambers", "Geological formations", "Guided cave walk"],
        "nearby": ["Gandikota", "Yaganti Temple", "Mylavaram Dam"],
        "best_season": "November to February",
        "best_time_to_visit": "November to February",
        "average_budget": 2600
    }
]


def ensure_destination_schema():
    inspector = inspect(engine)
    if "destinations" not in inspector.get_table_names():
        return

    existing = {
        column["name"] for column in inspector.get_columns("destinations")
    }
    columns = {
        "slug": "VARCHAR(150)",
        "district": "VARCHAR(100)",
        "category": "VARCHAR(100)",
        "type": "VARCHAR(50)",
        "details": "TEXT",
        "location": "VARCHAR(300)",
        "best_season": "VARCHAR(150)",
        "specialties": "JSON",
        "nearby": "JSON"
    }

    with engine.begin() as connection:
        for name, column_type in columns.items():
            if name not in existing:
                connection.execute(text(
                    f"ALTER TABLE destinations ADD COLUMN {name} {column_type}"
                ))


def seed_destination(db: Session, data: dict):
    destination = db.query(Destination).filter(
        Destination.slug == data["slug"]
    ).first()

    if not destination:
        destination = db.query(Destination).filter(
            Destination.name == data["name"],
            Destination.city == data["city"]
        ).first()

    if destination:
        for key, value in data.items():
            setattr(destination, key, value)
    else:
        destination = Destination(**data)
        db.add(destination)

    db.flush()
    return destination


def seed_related_data(db: Session, destination: Destination):
    if not db.query(Attraction).filter(
        Attraction.destination_id == destination.id,
        Attraction.name == f"{destination.name} Highlight"
    ).first():
        db.add(Attraction(
            destination_id=destination.id,
            name=f"{destination.name} Highlight",
            category=destination.category or "Attraction",
            description=destination.description,
            entry_fee=250,
            opening_time=time(9, 0),
            closing_time=time(18, 0),
            estimated_visit_hours=2,
            address=destination.location,
            image_url=destination.image_url
        ))

    if not db.query(Hotel).filter(
        Hotel.destination_id == destination.id,
        Hotel.name == f"{destination.name} Heritage Stay"
    ).first():
        db.add(Hotel(
            destination_id=destination.id,
            name=f"{destination.name} Heritage Stay",
            category="Boutique",
            price_per_night=3200,
            rating=4.5,
            address=destination.location,
            amenities="Wi-Fi, Breakfast, Parking",
            image_url=destination.image_url
        ))

    if not db.query(Restaurant).filter(
        Restaurant.destination_id == destination.id,
        Restaurant.name == f"{destination.name} Local Kitchen"
    ).first():
        db.add(Restaurant(
            destination_id=destination.id,
            name=f"{destination.name} Local Kitchen",
            cuisine="Telugu",
            average_cost=550,
            rating=4.4,
            is_vegetarian_friendly=True,
            address=destination.location,
            opening_hours="11:00-22:00",
            image_url=destination.image_url
        ))

    if not db.query(Transport).filter(
        Transport.destination_id == destination.id,
        Transport.provider == f"{destination.name} Local Cab"
    ).first():
        db.add(Transport(
            destination_id=destination.id,
            transport_type="Cab",
            provider=f"{destination.name} Local Cab",
            origin=destination.city,
            estimated_cost=1800,
            duration="1 day",
            booking_url=None
        ))


def seed_demo_trip(db: Session, destination: Destination):
    password_hash = PasswordHash.recommended()
    user = db.query(User).filter(User.email == "demo@travelishq.com").first()

    if not user:
        user = User(
            name="Demo Traveller",
            email="demo@travelishq.com",
            password_hash=password_hash.hash("Demo1234"),
            role="customer"
        )
        db.add(user)
        db.flush()

    trip = db.query(Trip).filter(
        Trip.user_id == user.id,
        Trip.trip_name == "Telangana Heritage Preview"
    ).first()

    if not trip:
        trip = Trip(
            user_id=user.id,
            destination_id=destination.id,
            trip_name="Telangana Heritage Preview",
            start_date=date(2027, 1, 10),
            end_date=date(2027, 1, 13),
            number_of_travellers=2,
            total_budget=25000,
            interests="history, temples, nature"
        )
        db.add(trip)
        db.flush()

    if not db.query(Itinerary).filter(
        Itinerary.trip_id == trip.id
    ).first():
        db.add_all([
            Itinerary(
                trip_id=trip.id,
                day_number=1,
                activity_name="Explore the fort",
                activity_type="Attraction",
                description="A guided first look at the heritage site.",
                scheduled_time=time(10, 0),
                estimated_cost=500,
                address=destination.location,
                sequence_number=1
            ),
            Itinerary(
                trip_id=trip.id,
                day_number=1,
                activity_name="Dinner at the local kitchen",
                activity_type="Restaurant",
                description="A local Telugu meal.",
                scheduled_time=time(19, 0),
                estimated_cost=1100,
                address=destination.location,
                sequence_number=2
            )
        ])

    hotel = db.query(Hotel).filter(
        Hotel.destination_id == destination.id
    ).first()

    if hotel and not db.query(Booking).filter(
        Booking.trip_id == trip.id,
        Booking.booking_reference == "TSQ-DEMO-001"
    ).first():
        db.add(Booking(
            trip_id=trip.id,
            booking_type="hotel",
            item_id=hotel.id,
            booking_reference="TSQ-DEMO-001",
            booking_date=date(2026, 12, 24),
            start_date=date(2027, 1, 10),
            end_date=date(2027, 1, 13),
            number_of_people=2,
            total_amount=9600,
            status="confirmed"
        ))

    if not db.query(TripExpense).filter(
        TripExpense.trip_id == trip.id,
        TripExpense.description == "Demo travel expense"
    ).first():
        db.add(TripExpense(
            trip_id=trip.id,
            category="Transport",
            description="Demo travel expense",
            amount=1800,
            expense_date=date(2027, 1, 10)
        ))


def main():
    ensure_destination_schema()
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        destination_records = []

        for data in DESTINATIONS:
            destination_records.append(seed_destination(db, data))

        db.flush()

        for destination in destination_records:
            seed_related_data(db, destination)

        seed_demo_trip(db, destination_records[0])
        db.commit()

    print("Mock destination and planner data seeded.")


if __name__ == "__main__":
    main()
