from pydantic import BaseModel, Field
from typing import Optional

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    confirm_password: str = Field(..., min_length=6)
    role: str = Field(default="Factory")
    first_name: str = Field(..., min_length=2)
    last_name: str = Field(..., min_length=2)
    phone: str = Field(..., min_length=7)
    company: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    username: str
    role: str
    first_name: str
    last_name: str

class UserResponse(BaseModel):
    id: str
    username: str
    role: str
    first_name: str
    last_name: str
    phone: str
    company: Optional[str]
    rating: float
    completed_trips: int
    driver_status: str

    class Config:
        from_attributes = True
