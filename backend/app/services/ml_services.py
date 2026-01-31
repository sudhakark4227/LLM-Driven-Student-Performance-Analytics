from app.models.student import Student

class FeatureEngine:
    """
    Module 3: Feature Engineering & Analytics Module
    Computes derived metrics.
    """
    def compute_features(self, student: Student) -> dict:
        # Simple derived features
        engagement_score = (student.attendance * 0.6) + (student.behavior_score * 0.4)
        consistency_index = student.attendance / 100.0 # Mock metric
        
        return {
            "engagement_score": engagement_score,
            "consistency_index": consistency_index,
            "projected_effort": student.study_hours * 5 # simple projection
        }

class Predictor:
    """
    Module 4: Numerical Performance Prediction Module (ML-Based)
    Predicts GPA and Score Ranges.
    """
    def predict(self, student: Student, features: dict) -> dict:
        # Mock Regression Model: 
        # GPA = 2.0 (bias) + 0.01*Attendance + 0.01*Behavior + 0.05*StudyHours
        base_gpa = 1.0
        gpa = base_gpa + (student.attendance * 0.015) + (student.behavior_score * 0.01) + (student.study_hours * 0.04)
        
        # Clamp GPA
        gpa = max(0.0, min(4.0, gpa))
        
        return {
            "predicted_gpa": round(gpa, 2)
        }

class RiskAnalyzer:
    """
    Module 6: Risk Detection & Early Warning Module
    """
    def analyze(self, predicted_gpa: float) -> dict:
        probability = 1.0 - (predicted_gpa / 4.0)
        
        level = "Low"
        if probability > 0.75:
            level = "Critical"
        elif probability > 0.5:
            level = "High"
        elif probability > 0.25:
            level = "Medium"
            
        return {
            "risk_probability": round(probability, 2),
            "risk_level": level
        }

feature_engine = FeatureEngine()
predictor = Predictor()
risk_analyzer = RiskAnalyzer()
