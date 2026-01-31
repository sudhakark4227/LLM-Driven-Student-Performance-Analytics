from fastapi import FastAPI, HTTPException, Body, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict
from app.models.student import Student, StudentUpdate
from app.services.data_manager import db
from app.services.orchestrator import orchestrator

app = FastAPI(
    title="LLM-Powered Student Performance Platform",
    description="Enterprise-level prediction system with real-time updates.",
    version="2.1.0"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    """
    On startup, run the AI pipeline on all initial/mock students 
    so they have recommendations populated.
    """
    print("Startup: Processing AI insights for all students...")
    students = db.get_all()
    count = 0
    for student in students:
        try:
            orchestrator.run_pipeline(student)
            count += 1
        except Exception as e:
            print(f"Startup: Error processing student {student.id}: {e}")
    print(f"Startup: Processed {count}/{len(students)} students.")

@app.post("/admin/recalculate", response_model=Dict[str, str])
def recalculate_all():
    """
    Force recalculation of AI insights for all students.
    """
    students = db.get_all()
    count = 0
    for student in students:
        orchestrator.run_pipeline(student)
        count += 1
    return {"message": f"Successfully recalculated insights for {count} students."}

@app.get("/")
def read_root():
    return {"message": "System Operational", "modules_active": ["Data", "ML", "LLM", "Risk", "Orchestrator", "BulkUpload"]}

@app.get("/students", response_model=List[Student])
def get_students():
    """Module 10: Web API (Read List)"""
    return db.get_all()

@app.get("/students/{student_id}", response_model=Student)
def get_student(student_id: int):
    """Module 10: Web API (Read Single)"""
    student = db.get_by_id(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@app.patch("/students/{student_id}", response_model=Student)
def update_student(student_id: int, update_data: StudentUpdate):
    """
    Module 2: Event Trigger Endpoint.
    Updating a student triggers the entire re-calculation pipeline.
    """
    updated_student = orchestrator.handle_student_update(student_id, update_data)
    if not updated_student:
        raise HTTPException(status_code=404, detail="Student not found")
    return updated_student

@app.post("/upload/csv", response_model=List[Student])
async def upload_students(file: UploadFile = File(...)):
    """
    Bulk Upload Module.
    Accepts a CSV, parses it, creates student records, and IMMEDIATELY runs the AI pipeline on them.
    """
    try:
        contents = await file.read()
        new_students = orchestrator.handle_bulk_upload(contents)
        return new_students
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
