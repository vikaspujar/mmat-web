from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.sql import func
from database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    client_name = Column(String(255), default="")
    project_name = Column(String(255), default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    # JSON blob: { tab_id: { question_number: { response, comment, weightage } } }
    answers = Column(JSON, default=dict)
    # Cached scores: { tab_id: { score, maturity_level, accuracy } }
    scores = Column(JSON, default=dict)
    status = Column(String(50), default="in_progress")  # in_progress, completed
