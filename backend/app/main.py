from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from . import models
from .routers import symptoms, reports, recommendations

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="HealthOne API", version="1.0")

# This block is critical for frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "https://healthone-two.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(symptoms.router)
app.include_router(reports.router)
app.include_router(recommendations.router)

@app.get("/")
def root():
    return {"message": "HealthOne API is running"}
from pydantic import BaseModel

class TriageInput(BaseModel):
    symptoms: str

class TriageOutput(BaseModel):
    risk_color: str
    risk_score: int
    message: str

@app.post("/api/triage/score", response_model=TriageOutput)
def score_triage(payload: TriageInput):
    text = payload.symptoms.lower()
    
    # Red (Critical) - Keywords
    red_keywords = ['chest pain', 'unconscious', 'bleeding heavily', 'severe difficulty breathing', 'stroke']
    # Yellow (Urgent)
    yellow_keywords = ['fever for 3 days', 'persistent vomiting', 'severe headache', 'dehydration']
    
    if any(k in text for k in red_keywords):
        return TriageOutput(risk_color='RED', risk_score=9, message='Immediate medical attention required.')
    elif any(k in text for k in yellow_keywords):
        return TriageOutput(risk_color='YELLOW', risk_score=5, message='Visit a doctor within 24 hours.')
    else:
        return TriageOutput(risk_color='GREEN', risk_score=2, message='Routine care. Monitor symptoms.')