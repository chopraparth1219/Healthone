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
    if payload.abha_id:
        verification = abha_service.mock_abdm_api_call(payload.abha_id)
        if verification["status"] == "FAILED":
            raise HTTPException(status_code=400, detail=verification["message"])

    # 1. Translate User Input to English
    english_symptoms = translation_service.translate_to_english(payload.symptoms, payload.source_language)

    # 2. Get AI Assessment in English
    english_ai_text = ai_service.check_symptoms(english_symptoms)
    risk = calculate_risk_color(english_symptoms) 

    # 3. Translate AI Assessment back to the user's language
    localized_ai_text = translation_service.translate_from_english(english_ai_text, payload.source_language)
    
    # 4. Save to Database
    record = models.SymptomQuery(
        abha_id=payload.abha_id,
        patient_name="ASHA Patient",
        symptoms=payload.symptoms, # Save original language
        risk_color=risk, 
        ai_response=localized_ai_text # Save localized version so Doctor Dashboard shows it too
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