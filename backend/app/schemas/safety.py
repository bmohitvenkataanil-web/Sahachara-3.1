from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class IncidentCreate(BaseModel):
    headline: str
    summary: Optional[str] = None
    incident_type: str = Field(..., description="harassment, stalking, eve_teasing, etc.")
    severity: int = Field(..., ge=1, le=10)
    confidence: float = Field(..., ge=0.0, le=1.0)
    location: Optional[str] = None
    landmark: Optional[str] = None
    city: str = "Hyderabad"
    state: str = "Telangana"
    country: str = "India"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    incident_date: Optional[str] = None
    incident_time: Optional[str] = None
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    expiry_days: int = 30
    keywords: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)

class DuplicateCheckRequest(BaseModel):
    url: Optional[str] = None
    headline: str

class PipelineLogCreate(BaseModel):
    started_at: datetime
    completed_at: datetime
    articles_seen: int = 0
    articles_processed: int = 0
    articles_relevant: int = 0
    duplicates_skipped: int = 0
    geocoding_failures: int = 0
    ai_failures: int = 0
    database_failures: int = 0
    incidents_inserted: int = 0
