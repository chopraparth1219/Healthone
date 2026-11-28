from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, ai_service, abha_service, translation_service # <-- ALL IMPORTS HERE
from ..database import get_db

router = APIRouter(prefix="/api/symptoms", tags=["Symptom Checker"])

def calculate_risk_color(symptoms: str):
    text = symptoms.lower()
    red_keywords = ['chest pain', 'unconscious', 'bleeding heavily', 'severe difficulty breathing', 'stroke', 'सीने में दर्द']
    yellow_keywords = ['fever for 3 days', 'persistent vomiting', 'severe headache', 'dehydration', 'बुखार']
    
    if any(k in text for k in red_keywords): return "RED"
    if any(k in text for k in yellow_keywords): return "YELLOW"
    return "GREEN"

@router.post("/check", response_model=schemas.SymptomResponse)
def check_symptoms(payload: schemas.SymptomInput, db: Session = Depends(get_db)):
    # 1. Verify ABHA ID
    if payload.abha_id:
        verification = abha_service.mock_abdm_api_call(payload.abha_id)
        if verification["status"] == "FAILED":
            raise HTTPException(status_code=400, detail=verification["message"])

    # 2. Translate to English (Using Bhashini or Groq fallback)
    english_symptoms = translation_service.translate_to_english(payload.symptoms, source_language="hi")

    # 3. AI Assessment & Risk Color
    ai_text = ai_service.check_symptoms(english_symptoms)
    risk = calculate_risk_color(english_symptoms) 
    
    # 4. Save to Database
    record = models.SymptomQuery(
        abha_id=payload.abha_id,
        patient_name="ASHA Patient",
        symptoms=payload.symptoms, # Save original language for the doctor
        risk_color=risk, 
        ai_response=ai_text
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@router.get("/cases", response_model=list[schemas.SymptomResponse])
def get_all_cases(db: Session = Depends(get_db)):
    # Fetch cases, order by risk (RED first) then by newest
    cases = db.query(models.SymptomQuery).order_by(models.SymptomQuery.created_at.desc()).all()
    
    # Sort so RED is first, YELLOW second, GREEN last
    priority = {"RED": 1, "YELLOW": 2, "GREEN": 3}
    cases.sort(key=lambda x: (priority.get(x.risk_color, 4), -x.id))
    
    return cases