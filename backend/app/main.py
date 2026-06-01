from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.api.student import router as student_router
from app.api.student_mark import router as student_mark_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(student_router)
app.include_router(student_mark_router)

@app.get("/")
def root():
    return {
        "message": "Student Marks Management System API"
    }