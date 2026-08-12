from sqlalchemy import Column, Integer, DateTime
from app.models.base import BaseModel

class ProcessingLog(BaseModel):
    __tablename__ = "processing_logs"

    started_at = Column(DateTime(timezone=True), nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=False)
    articles_seen = Column(Integer, nullable=False, default=0)
    articles_processed = Column(Integer, nullable=False, default=0)
    articles_relevant = Column(Integer, nullable=False, default=0)
    duplicates_skipped = Column(Integer, nullable=False, default=0)
    geocoding_failures = Column(Integer, nullable=False, default=0)
    ai_failures = Column(Integer, nullable=False, default=0)
    database_failures = Column(Integer, nullable=False, default=0)
    incidents_inserted = Column(Integer, nullable=False, default=0)
