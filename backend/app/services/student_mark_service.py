from sqlalchemy.orm import Session

from app.models.student import Student
from app.models.student_mark import StudentMark
from app.schemas.student_mark import StudentMarkCreate

from app.exceptions.student_mark import StudentNotFoundError, DuplicateSubjectError

def create_student_mark(
    db: Session,
    payload: StudentMarkCreate
):
    student = (
        db.query(Student)
        .filter(
            Student.id == payload.student_id
        )
        .first()
    )

    if not student:
        raise StudentNotFoundError()

    existing_record = (
        db.query(StudentMark)
        .filter(
            StudentMark.student_id == payload.student_id,
            StudentMark.semester == payload.semester,
            StudentMark.subject == payload.subject
        )
        .first()
    )

    if existing_record:
        raise DuplicateSubjectError()

    percentage = (
        payload.marks
        / payload.out_of_marks
    ) * 100

    status = (
        "Pass"
        if percentage >= 40
        else "Fail"
    )

    student_mark = StudentMark(
        student_id=payload.student_id,
        semester=payload.semester,
        subject=payload.subject,
        marks=payload.marks,
        out_of_marks=payload.out_of_marks,
        percentage=round(
            percentage,
            2
        ),
        status=status
    )

    db.add(student_mark)

    try:
        db.commit()
    except:
        db.rollback()
        raise
    
    db.refresh(student_mark)

    return student_mark