from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.schemas.student_mark import StudentMarkCreate
from app.services.student_mark_service import create_student_mark
from app.database.dependencies import get_db

from app.exceptions.student_mark import (
    StudentNotFoundError, DuplicateSubjectError
)

router = APIRouter(
    prefix="/student-marks",
    tags=["Student Marks"]
)

@router.post("/")
def create_mark(
    payload: StudentMarkCreate,
    db: Session = Depends(get_db)
):
    try:
        student_mark = create_student_mark(
            db=db,
            payload=payload
        )

        return {
            "id": student_mark.id,
            "message": "Student marks added successfully"
        }

    except StudentNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    except DuplicateSubjectError:
        raise HTTPException(
            status_code=400,
            detail="Subject already exists for this semester"
        )