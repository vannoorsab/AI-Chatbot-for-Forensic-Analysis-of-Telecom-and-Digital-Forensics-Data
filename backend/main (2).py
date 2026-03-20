from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv
from supabase import create_client, Client
import json

load_dotenv()

app = FastAPI(title="AI Case Management System API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Supabase
supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
supabase_key = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
supabase: Client = create_client(supabase_url, supabase_key)

# Pydantic Models
class CaseCreate(BaseModel):
    case_id: str
    title: str
    description: Optional[str] = None
    status: str = "open"
    priority: str = "medium"
    officer_assigned: Optional[str] = None
    case_type: Optional[str] = None

class Case(CaseCreate):
    id: str
    created_at: str
    updated_at: str

class EvidenceCreate(BaseModel):
    case_id: str
    evidence_type: str
    description: Optional[str] = None
    location: Optional[str] = None
    chain_of_custody: Optional[str] = None

class Evidence(EvidenceCreate):
    id: str
    processed_status: str
    ai_analysis: Optional[str] = None
    created_at: str

class AlertCreate(BaseModel):
    case_id: Optional[str] = None
    alert_type: str
    severity: str = "medium"
    message: str
    action_recommended: Optional[str] = None

class Alert(AlertCreate):
    id: str
    created_at: str
    resolved_at: Optional[str] = None

class ChatMessage(BaseModel):
    case_id: Optional[str] = None
    user_message: str
    ai_response: str

class AnalyticsResponse(BaseModel):
    total_cases: int
    open_cases: int
    closed_cases: int
    critical_alerts: int
    evidence_processed: int

# Routes
@app.get("/")
async def root():
    return {"message": "AI Case Management System API"}

@app.get("/health")
async def health():
    return {"status": "ok"}

# Cases endpoints
@app.get("/api/cases", response_model=List[Case])
async def get_cases():
    try:
        response = supabase.table("cases").select("*").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases", response_model=Case)
async def create_case(case: CaseCreate):
    try:
        response = supabase.table("cases").insert(case.dict()).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/cases/{case_id}")
async def get_case(case_id: str):
    try:
        response = supabase.table("cases").select("*").eq("id", case_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Case not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/cases/{case_id}/analyze")
async def analyze_case(case_id: str):
    """Run AI analysis on a case"""
    try:
        # Mock AI analysis response
        analysis = {
            "case_id": case_id,
            "analysis": "Case analysis complete. Pattern detection enabled. Recommended actions: Review evidence chain, Cross-reference with similar cases, Contact witnesses for follow-up interviews.",
            "confidence_score": 0.82,
            "recommendations": [
                "Expand geographic search radius",
                "Interview related suspects",
                "Review surveillance footage",
            ]
        }
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Evidence endpoints
@app.get("/api/evidence")
async def get_evidence():
    try:
        response = supabase.table("evidence").select("*").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/evidence", response_model=Evidence)
async def create_evidence(evidence: EvidenceCreate):
    try:
        response = supabase.table("evidence").insert(evidence.dict()).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/evidence/{evidence_id}/process")
async def process_evidence(evidence_id: str):
    """Run AI-based evidence analysis"""
    try:
        analysis = {
            "evidence_id": evidence_id,
            "status": "processing",
            "analysis": "Evidence processing initiated. AI analysis will identify key features, patterns, and matches against known evidence database.",
            "confidence": 0.75
        }
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Alerts endpoints
@app.get("/api/alerts")
async def get_alerts():
    try:
        response = supabase.table("alerts").select("*").execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/alerts", response_model=Alert)
async def create_alert(alert: AlertCreate):
    try:
        response = supabase.table("alerts").insert(alert.dict()).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Pattern detection
@app.get("/api/patterns/detect")
async def detect_patterns():
    """Detect patterns across cases"""
    try:
        response = supabase.table("case_patterns").select("*").execute()
        patterns = response.data
        return {
            "total_patterns": len(patterns),
            "patterns": patterns,
            "ai_insights": "Pattern analysis complete. 4 active patterns detected. Highest confidence: Vehicle theft ring (0.82). Recommended action: Coordinate with organized crime unit."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Chat endpoint
@app.post("/api/chat")
async def chat(message: ChatMessage):
    """Chatbot endpoint with mock AI responses"""
    try:
        responses = {
            "default": "I can help you analyze cases, review evidence, detect patterns, and provide investigative recommendations.",
            "pattern": "Analysis shows vehicle theft pattern with 0.82 confidence. Recommend coordinating with multiple precincts.",
            "evidence": "Evidence processing complete. All forensic analyses are on schedule. 142 total pieces of evidence processed.",
            "status": "Current status: 83 cases active, 12 require attention, 3 critical alerts pending."
        }
        
        user_msg = message.user_message.lower()
        if "pattern" in user_msg:
            ai_response = responses["pattern"]
        elif "evidence" in user_msg:
            ai_response = responses["evidence"]
        elif "status" in user_msg:
            ai_response = responses["status"]
        else:
            ai_response = responses["default"]
        
        # Store in database
        chat_data = {
            "case_id": message.case_id,
            "user_message": message.user_message,
            "ai_response": ai_response
        }
        supabase.table("chat_history").insert(chat_data).execute()
        
        return {"user_message": message.user_message, "ai_response": ai_response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Analytics endpoints
@app.get("/api/analytics/summary", response_model=AnalyticsResponse)
async def get_analytics_summary():
    """Generate analytics summary"""
    try:
        cases = supabase.table("cases").select("*").execute()
        alerts = supabase.table("alerts").select("*").execute()
        evidence = supabase.table("evidence").select("*").execute()
        
        cases_data = cases.data
        total_cases = len(cases_data)
        open_cases = len([c for c in cases_data if c["status"] == "open"])
        closed_cases = len([c for c in cases_data if c["status"] == "closed"])
        
        alerts_data = alerts.data
        critical_alerts = len([a for a in alerts_data if a["severity"] == "critical" and not a["resolved_at"]])
        
        evidence_data = evidence.data
        evidence_processed = len([e for e in evidence_data if e["processed_status"] == "completed"])
        
        return AnalyticsResponse(
            total_cases=total_cases,
            open_cases=open_cases,
            closed_cases=closed_cases,
            critical_alerts=critical_alerts,
            evidence_processed=evidence_processed
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
