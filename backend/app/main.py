from fastapi import FastAPI

from app.api.student import router as student_router
from app.api.student_mark import router as student_mark_router

app = FastAPI()

app.include_router(student_router)
app.include_router(student_mark_router)

@app.get("/")
def root():
    return {
        "message": "Student Marks Management System API"
    }