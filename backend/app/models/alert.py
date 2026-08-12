from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime
from app.models.base import BaseModel
from sqlalchemy.sql import func

class HighPriorityAlert(BaseModel):
    __tablename__ = "high_priority_alerts"

    incident_id = Column(String, nullable=False)
    headline = Column(String, nullable=False)
    incident_type = Column(String, nullable=False)
    severity = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=False)
    location = Column(String, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    notified = Column(Boolean, nullable=False, default=False)
