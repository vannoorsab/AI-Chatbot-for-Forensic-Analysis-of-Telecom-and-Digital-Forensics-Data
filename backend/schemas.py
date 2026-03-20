from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class OfficerBase(BaseModel):
    name: str
    officer_id: str
    role: str

class OfficerCreate(OfficerBase):
    pass

class Officer(OfficerBase):
    id: int
    case_id: int

    class Config:
        orm_mode = True

class CaseBase(BaseModel):
    name: str
    description: str

class CaseCreate(CaseBase):
    pass

class Case(CaseBase):
    id: int
    case_id: str
    created_at: datetime
    officers: List[Officer] = []

    class Config:
        orm_mode = True

class AnalysisResultBase(BaseModel):
    data_type: str
    result_json: str

class AnalysisResult(AnalysisResultBase):
    id: int
    case_id: int
    created_at: datetime

    class Config:
        orm_mode = True
