from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, APIRouter, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import pandas as pd
import io
import json
from . import models, schemas, database
from .database import engine, get_db
from .services import data_processing, analysis_engine, graph_service, ai_service, report_generator
import datetime
import uuid

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-Powered Case Management & Crime Intelligence System")

# CORS Middleware for Next.js communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow all. Restrict in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

router = APIRouter(prefix="/api")

@router.post("/cases", response_model=schemas.Case)
@router.post("/cases/", response_model=schemas.Case)
def create_case(case: schemas.CaseCreate, db: Session = Depends(get_db)):
    case_id = f"CASE-{datetime.date.today().year}-{uuid.uuid4().hex[:4].upper()}"
    db_case = models.Case(**case.dict(), case_id=case_id)
    db.add(db_case)
    db.commit()
    db.refresh(db_case)
    return db_case

@router.get("/cases", response_model=List[schemas.Case])
@router.get("/cases/", response_model=List[schemas.Case])
def read_cases(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Case).offset(skip).limit(limit).all()

@router.get("/cases/{case_id_val}")
def get_case_details(case_id_val: str, db: Session = Depends(get_db)):
    # Handle numeric ID or string Case ID
    if case_id_val.isdigit():
        db_case = db.query(models.Case).filter(models.Case.id == int(case_id_val)).first()
    else:
        db_case = db.query(models.Case).filter(models.Case.case_id == case_id_val).first()
        
    if not db_case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    analysis = db.query(models.AnalysisResult).filter(models.AnalysisResult.case_id == db_case.id).order_by(models.AnalysisResult.created_at.desc()).first()
    
    return {
        "id": db_case.id,
        "case_id": db_case.case_id,
        "name": db_case.name,
        "description": db_case.description,
        "status": "Active",
        "priority": "High",
        "officers": db_case.officers,
        "analysis": json.loads(analysis.result_json) if analysis else None
    }

@router.post("/cases/{case_id}/analyze")
def trigger_analysis(case_id: int, db: Session = Depends(get_db)):
    return {"status": "Analysis triggered", "timestamp": str(datetime.datetime.now())}

# Evidence Management
@router.get("/evidence")
def get_evidence():
    return [
        {"id": "E-001", "name": "Standard CDR Export", "type": "CDR", "status": "Processed", "date": "2024-03-20"},
        {"id": "E-002", "name": "Suspect Tower Logs", "type": "Tower", "status": "Pending", "date": "2024-03-19"}
    ]

@router.post("/evidence")
def add_evidence(payload: Dict = Body(...)):
    return {"id": f"E-{uuid.uuid4().hex[:3].upper()}", "status": "Created"}

# Alerts Management
@router.get("/alerts")
def get_alerts():
    return [
        {"id": 1, "title": "Abnormal Night Activity", "severity": "High", "description": "Multiple calls detected between 2 AM and 4 AM from Node A."},
        {"id": 2, "title": "Frequent Number Change", "severity": "Medium", "description": "Suspect device 0x42 has swapped SIM cards 3 times in 24h."}
    ]

# Analytics Hub
@router.get("/analytics/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    total_cases = db.query(models.Case).count()
    return {
        "total_cases": total_cases,
        "total_evidence": 12,
        "active_alerts": 8,
        "risk_levels": {"Critical": 2, "High": 3, "Medium": 3}
    }

# Unified Chat Endpoint
@router.post("/chat")
def chat_endpoint(payload: Dict = Body(...), db: Session = Depends(get_db)):
    msg = payload.get("user_message", "")
    case_id = payload.get("case_id")
    
    context = {"case_name": "General", "analysis": None}
    if case_id:
        try:
            details = get_case_details(str(case_id), db)
            context["case_name"] = details["name"]
            context["analysis"] = details["analysis"]
        except:
            pass
            
    response = ai_service.get_ai_response(msg, context)
    return {"ai_response": response}

@router.post("/upload/{case_id}/")
async def upload_file(case_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Find actual database ID
    if case_id.isdigit():
        db_case = db.query(models.Case).filter(models.Case.id == int(case_id)).first()
    else:
        db_case = db.query(models.Case).filter(models.Case.case_id == case_id).first()
        
    if not db_case:
        raise HTTPException(status_code=404, detail="Case not found")

    content = await file.read()
    # Check if content is empty
    if not content:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        df = pd.read_csv(io.BytesIO(content)) if file.filename.endswith('.csv') else pd.read_excel(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading file: {str(e)}")

    cleaned_df = data_processing.clean_cdr_data(df)
    
    # Analyze
    analysis_results = analysis_engine.calculate_risk_score(cleaned_df)
    network_results = graph_service.build_network_graph(cleaned_df)
    
    # Merge all intelligence
    full_result = {
        **analysis_results,
        "network": network_results,
        "filename": file.filename,
        "timestamp": str(datetime.datetime.now())
    }
    
    db_result = models.AnalysisResult(
        case_id=db_case.id, # Use actual database integer ID
        data_type="CDR", 
        result_json=json.dumps(full_result)
    )
    db.add(db_result)
    db.commit()
    return {"id": db_result.id, "status": "Processed", "count": len(cleaned_df)}

@router.get("/report/{case_id}")
def get_report(case_id: int, db: Session = Depends(get_db)):
    details = get_case_details(str(case_id), db)
    if not details['analysis']:
        raise HTTPException(status_code=400, detail="No analysis data")
    pdf_content = report_generator.generate_pdf_report(
        case_info={"name": details['name'], "case_id": details['case_id'], "description": details['description']},
        suspicious_numbers=details['analysis']['risk_scores'],
        officer_list=[{"name": o.name, "officer_id": o.officer_id, "role": o.role} for o in details['officers']]
    )
    return Response(content=pdf_content, media_type="application/pdf")

app.include_router(router)
