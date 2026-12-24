from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.utils.dependencies import get_current_user
from app.database import get_db
from app.models.entities import User
from app.schemas.user import ( UserRegister, UserLogin, UserResponse, TokenResponse )
from app.utils.security import ( hash_password, verify_password, create_access_token )


router = APIRouter(prefix="/auth", tags=["Authentication"])


# 1. User Registration - CUSTOMER ONLY
@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegister, db: Session = Depends(get_db)):
    normalized_email = user_data.email.strip().lower()
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    hashed_password = hash_password(user_data.password)
    new_user = User(
        name=user_data.name.strip(),
        email=normalized_email,
        password_hash=hashed_password,
        role="customer"
    )
    db.add(new_user)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        ) from error
    db.refresh(new_user)
    return new_user


# 2. User Login
@router.post("/login", response_model=TokenResponse)
def login_user(user_data: UserLogin, db: Session = Depends(get_db)):
    normalized_email = user_data.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    access_token = create_access_token(data={"sub": str(user.id)})
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# 3. Get Currently Logged-in User
@router.get("/me", response_model=UserResponse)
def get_logged_in_user(current_user: User = Depends(get_current_user)):
    return current_user