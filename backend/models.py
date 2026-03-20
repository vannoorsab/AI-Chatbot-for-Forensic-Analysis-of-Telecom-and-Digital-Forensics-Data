from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
import datetime

class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(String, unique=True, index=True) # Auto-generated like CASE-2026-001
    name = Column(String, index=True)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    officers = relationship("Officer", back_populates="case")

class Officer(Base):
    __tablename__ = "officers"

    id = Column(Integer, primary_key=True, index=True)
    officer_id = Column(String, unique=True, index=True)
    name = Column(String)
    role = Column(String) # Lead / Assistant
    case_id = Column(Integer, ForeignKey("cases.id"))

    case = relationship("Case", back_populates="officers")

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"))
    data_type = Column(String) # CDR, IPDR, Tower
    result_json = Column(Text) # Store summarized analytics
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
