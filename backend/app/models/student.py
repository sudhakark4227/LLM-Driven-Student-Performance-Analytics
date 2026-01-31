from pydantic import BaseModel
from typing import List, Optional, Dict

class StudentBase(BaseModel):
    name: str
    attendance: float
    study_hours: float
    behavior_score: float
    prev_gpa: float

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    attendance: Optional[float] = None
    study_hours: Optional[float] = None
    behavior_score: Optional[float] = None
    prev_gpa: Optional[float] = None
    feedback: Optional[str] = None # Unstructured text

class Student(StudentBase):
    id: int
    predicted_gpa: Optional[float] = None
    risk_level: str = "Unknown"
    risk_probability: float = 0.0
    # Insights/Explanations
    prediction_explanation: Optional[str] = None
    study_recommendation: Optional[str] = None
    
    class Config:
        from_attributes = True
