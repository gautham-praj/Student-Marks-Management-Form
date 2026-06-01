from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.schemas.student_mark import StudentMarkCreate
from app.services.student_mark_service import (
    create_student_mark,
    get_student_marks_report
)

from app.database.dependencies import get_db

from app.schemas.report import StudentMarkReportResponse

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
    
@router.get(
    "/",
    response_model=StudentMarkReportResponse
)
def get_report(
    page: int = 1,
    page_size: int = 10,
    student_name: str | None = None,
    semester: int | None = None,
    subject: str | None = None,
    status: str | None = None,
    sort_by: str | None = None,
    order: str = "asc",
    db: Session = Depends(get_db)
):
    return get_student_marks_report(
        db=db,
        page=page,
        page_size=page_size,
        student_name=student_name,
        semester=semester,
        subject=subject,
        status=status,
        sort_by=sort_by,
        order=order
    )