from typing import List, Optional
from app.models.student import Student, StudentUpdate, StudentCreate
import pandas as pd
import io

class DataManager:
    """
    Module 1: Central Data Management & Sync Module
    Acts as the single source of truth.
    """
    def __init__(self):
        # Initial Mock Data
        self._students = [
            Student(id=1, name="Alice Johnson", attendance=95, study_hours=12, behavior_score=90, prev_gpa=3.8, risk_level="Low", risk_probability=0.05, predicted_gpa=3.9),
            Student(id=2, name="Bob Smith", attendance=70, study_hours=4, behavior_score=65, prev_gpa=2.5, risk_level="High", risk_probability=0.85, predicted_gpa=2.3),
            Student(id=3, name="Charlie Brown", attendance=88, study_hours=8, behavior_score=85, prev_gpa=3.2, risk_level="Medium", risk_probability=0.45, predicted_gpa=3.3),
            Student(id=4, name="Diana Ross", attendance=98, study_hours=15, behavior_score=95, prev_gpa=3.9, risk_level="Low", risk_probability=0.01, predicted_gpa=4.0),
            Student(id=5, name="Evan Wright", attendance=60, study_hours=2, behavior_score=50, prev_gpa=1.8, risk_level="Critical", risk_probability=0.95, predicted_gpa=1.6),
        ]
        self._next_id = 6
    
    def get_all(self) -> List[Student]:
        return self._students
    
    def get_by_id(self, student_id: int) -> Optional[Student]:
        return next((s for s in self._students if s.id == student_id), None)
    
    def update(self, student_id: int, update_data: StudentUpdate) -> Optional[Student]:
        student = self.get_by_id(student_id)
        if not student:
            return None
        
        # Apply updates
        update_dict = update_data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            if hasattr(student, key):
                setattr(student, key, value)
        
        return student

    def bulk_add_from_csv(self, file_content: bytes) -> List[Student]:
        """
        Parses CSV content and adds new students.
        """
        try:
            df = pd.read_csv(io.BytesIO(file_content))
            
            # Expected columns: Name, Attendance, StudyHours, BehaviorScore, PrevGPA
            # Rename columns to match model if necessary, or assume exact match
            # For robustness, we lower-case and strip spaces from headers
            df.columns = [c.strip().lower().replace(' ', '_') for c in df.columns]
            
            new_students = []
            for _, row in df.iterrows():
                # Map CSV common column names to our internal model attributes
                # We try to be flexible with naming
                name = row.get('name') or row.get('student_name')
                att = row.get('attendance')
                study = row.get('study_hours') or row.get('study_time')
                beh = row.get('behavior_score') or row.get('behavior')
                gpa = row.get('prev_gpa') or row.get('gpa') or row.get('previous_gpa')

                if name and att is not None:
                    # Create basic student object
                    s = Student(
                        id=self._next_id,
                        name=str(name),
                        attendance=float(att),
                        study_hours=float(study) if study is not None else 5.0,
                        behavior_score=float(beh) if beh is not None else 70.0,
                        prev_gpa=float(gpa) if gpa is not None else 2.5,
                        risk_level="Unknown",   # Will be calculated by orchestrator
                        risk_probability=0.0,
                        predicted_gpa=0.0
                    )
                    new_students.append(s)
                    self._next_id += 1
            
            # Add to main database
            self._students.extend(new_students)
            return new_students
            
        except Exception as e:
            print(f"Error parsing CSV: {e}")
            return []

# Singleton instance
db = DataManager()
