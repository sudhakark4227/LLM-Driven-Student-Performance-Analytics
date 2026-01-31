from app.models.student import Student, StudentUpdate
from app.services.data_manager import db
from app.services.ml_services import feature_engine, predictor, risk_analyzer
from app.services.llm_engine import llm_engine
from typing import List

class PipelineOrchestrator:
    """
    Module 2: Real-Time Update & Event Listener Module
    Orchestrate the flow: Update -> Feature -> Predict -> Insight -> Risk -> Save
    """
    def handle_student_update(self, student_id: int, update_data: StudentUpdate) -> Student:
        # 1. Central Data Module: Update raw data
        student = db.update(student_id, update_data)
        if not student:
            return None
        
        # 2. Trigger Pipeline (The "Event")
        self.run_pipeline(student)
        
        return student

    def handle_bulk_upload(self, file_content: bytes) -> List[Student]:
        # 1. Save to DB
        new_students = db.bulk_add_from_csv(file_content)
        
        # 2. Trigger Pipeline for EACH new student
        for student in new_students:
            self.run_pipeline(student)
            
        return new_students

    def run_pipeline(self, student: Student):
        """
        Executes the dependent modules in order.
        """
        # Module 3: Feature Engineering
        features = feature_engine.compute_features(student)
        
        # Module 4: Prediction
        prediction = predictor.predict(student, features)
        student.predicted_gpa = prediction['predicted_gpa']
        
        # Module 6: Risk Detection
        risk = risk_analyzer.analyze(student.predicted_gpa)
        student.risk_level = risk['risk_level']
        student.risk_probability = risk['risk_probability']
        
        # Module 5 & 9: LLM Explanation
        explanation = llm_engine.generate_explanation(student, features, prediction)
        student.prediction_explanation = explanation
        
        # Module 7: Recommendations
        recommendation = llm_engine.generate_recommendation(student, student.risk_level)
        student.study_recommendation = recommendation
        
        # In a real app, we would save the computed fields back to DB here
        # Since 'student' is a reference to the object in DataManager, it is already "updated" in memory


orchestrator = PipelineOrchestrator()
