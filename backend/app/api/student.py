from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.models.student import Student
from app.schemas.student import StudentCreate
from app.database.dependencies import get_db


router = APIRouter(
    prefix="/students",
    tags=["Students"]
)

@router.post("/")
def create_student(
    payload: StudentCreate,
    db: Session = Depends(get_db)
):
    student = Student(
        student_name=payload.student_name,
        dob=payload.dob
    )

    db.add(student)

    db.commit()

    db.refresh(student)

    return {
        "id": student.id,
        "message": "Student created successfully"
    }