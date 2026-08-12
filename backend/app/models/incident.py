from sqlalchemy import Column, Float, String, Integer, DateTime, Boolean, JSON
from app.models.base import BaseModel
from datetime import datetime

class Incident(BaseModel):
    __tablename__ = "incidents"

    headline = Column(String, nullable=False)
    summary = Column(String, nullable=True)
    incident_type = Column(String, nullable=False)  # harassment, stalking, eve_teasing, sexual_assault, kidnapping, molestation, trafficking, domestic_violence, unsafe_area, unsafe_road, police_advisory, suspicious_activity, other
    severity = Column(Integer, nullable=False)      # 1 to 10
    confidence = Column(Float, nullable=False)      # 0.0 to 1.0
    location = Column(String, nullable=True)
    landmark = Column(String, nullable=True)
    city = Column(String, nullable=False, default="Hyderabad")
    state = Column(String, nullable=False, default="Telangana")
    country = Column(String, nullable=False, default="India")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    incident_date = Column(String, nullable=True)
    incident_time = Column(String, nullable=True)
    source_name = Column(String, nullable=True)
    source_url = Column(String, nullable=True)
    published_at = Column(DateTime(timezone=True), nullable=True)
    expiry_days = Column(Integer, nullable=False, default=30)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    keywords = Column(JSON, nullable=True)
    tags = Column(JSON, nullable=True)
    ai_processed = Column(Boolean, nullable=False, default=True)
    location_uncertain = Column(Boolean, nullable=False, default=False)
    active = Column(Boolean, nullable=False, default=True)
