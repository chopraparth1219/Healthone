from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from .database import Base

class SymptomQuery(Base):
    __tablename__ = "symptom_queries"
    id = Column(Integer, primary_key=True, index=True)
    abha_id = Column(String, nullable=True) # NEW: Stores ABHA ID
    patient_name = Column(String, default="Unknown Patient")
    symptoms = Column(Text, nullable=False)
    risk_color = Column(String, default="GREEN")
    ai_response = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ReportSummary(Base):
    __tablename__ = "report_summaries"
    id = Column(Integer, primary_key=True, index=True)
    report_text = Column(Text, nullable=False)
    summary = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Recommendation(Base):
    __tablename__ = "recommendations"
    id = Column(Integer, primary_key=True, index=True)
    profile_data = Column(Text, nullable=False)
    advice = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)