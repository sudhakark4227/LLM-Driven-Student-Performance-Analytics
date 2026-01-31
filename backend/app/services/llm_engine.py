from app.models.student import Student
import random

class LLMEngine:
    """
    Module 5: LLM Reasoning & Explanation Module
    Module 7: Personalized Recommendation & Study Plan Module
    Module 9: Explainable AI (XAI)
    """
    
    def generate_explanation(self, student: Student, features: dict, prediction: dict) -> str:
        """
        Simulates an LLM explaining *why* the prediction was made.
        """
        gpa = prediction['predicted_gpa']
        att = student.attendance
        beh = student.behavior_score
        
        reasons = []
        if att < 75:
            reasons.append("low class attendance")
        elif att > 90:
            reasons.append("consistent attendance")
            
        if beh < 70:
            reasons.append("recent behavioral incidents")
        elif beh > 90:
            reasons.append("excellent classroom engagement")
            
        if student.study_hours < 5:
            reasons.append("minimal home study hours")
            
        reason_str = " and ".join(reasons) if reasons else "general performance trends"
        
        return f"The predicted GPA of {gpa} is primarily influenced by {reason_str}. The model detected a correlation between your {features['engagement_score']} engagement score and final outcomes."

    def generate_recommendation(self, student: Student, risk_level: str) -> str:
        """
        Simulates personalized advice.
        """
        if risk_level in ["Critical", "High"]:
            return "IMMEDIATE ACTION: Schedule a meeting with an academic counselor. Focus on increasing attendance to at least 85% and dedicate 2 extra hours daily to core subjects."
        elif risk_level == "Medium":
            return "Monitor progress closely. Try to participate more in class discussions to boost your behavior score. A weekly review of key topics is recommended."
        else:
            return "Maintain your current routine. Consider taking advanced electives or peer mentoring roles to further enhance your profile."

llm_engine = LLMEngine()
