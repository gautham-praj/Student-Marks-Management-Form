from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.student import Student
from app.models.student_mark import StudentMark
from app.schemas.student_mark import StudentMarkCreate
from app.schemas.student_mark_update import StudentMarkUpdate

from app.exceptions.student_mark import StudentNotFoundError, DuplicateSubjectError, StudentMarkNotFoundError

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

def get_student_marks_report(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    student_name: str | None = None,
    semester: int | None = None,
    subject: str | None = None,
    status: str | None = None,
    sort_by: str | None = None,
    order: str = "asc"
):
    query = (
        db.query(StudentMark, Student)
        .join(
            Student,
            Student.id == StudentMark.student_id
        )
    )

    # Filters

    if student_name:
        query = query.filter(
            Student.student_name.ilike(
                f"%{student_name}%"
            )
        )

    if semester:
        query = query.filter(
            StudentMark.semester == semester
        )

    if subject:
        query = query.filter(
            StudentMark.subject.ilike(
                f"%{subject}%"
            )
        )

    if status:
        query = query.filter(
            StudentMark.status == status
        )

    # Sorting

    SORTABLE_COLUMNS = {
        "student_name": Student.student_name,
        "semester": StudentMark.semester,
        "subject": StudentMark.subject,
        "marks": StudentMark.marks,
        "out_of_marks": StudentMark.out_of_marks,
        "percentage": StudentMark.percentage,
        "status": StudentMark.status,
        "dob": Student.dob
    }

    if sort_by:
        column = SORTABLE_COLUMNS.get(sort_by)

        if column:
            if order.lower() == "desc":
                query = query.order_by(
                    column.desc()
                )
            else:
                query = query.order_by(
                    column.asc()
                )

    total = query.count()

    totals_query = query.order_by(None)

    total_marks = (
        totals_query.with_entities(
            func.sum(StudentMark.marks)
        )
        .scalar()
        or 0
    )

    total_out_of_marks = (
        totals_query.with_entities(
            func.sum(StudentMark.out_of_marks)
        )
        .scalar()
        or 0
    )

    overall_percentage = 0

    if total_out_of_marks > 0:
        overall_percentage = round(
            (total_marks / total_out_of_marks) * 100,
            2
        )

    records = (
        query
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = []

    for mark, student in records:
        items.append(
            {
                "id": mark.id,
                "student_id": student.id,
                "student_name": student.student_name,
                "dob": student.dob,
                "semester": mark.semester,
                "subject": mark.subject,
                "marks": mark.marks,
                "out_of_marks": mark.out_of_marks,
                "percentage": float(mark.percentage),
                "status": mark.status
            }
        )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "grand_total_marks": total_marks,
        "grand_total_out_of_marks": total_out_of_marks,
        "overall_percentage": overall_percentage
    }

def update_student_mark(
    db: Session,
    mark_id: int,
    payload: StudentMarkUpdate
):
    student_mark = (
        db.query(StudentMark)
        .filter(
            StudentMark.id == mark_id
        )
        .first()
    )

    if not student_mark:
        raise StudentMarkNotFoundError()

    duplicate_record = (
        db.query(StudentMark)
        .filter(
            StudentMark.student_id
            == student_mark.student_id,

            StudentMark.semester
            == payload.semester,

            StudentMark.subject
            == payload.subject,

            StudentMark.id != mark_id
        )
        .first()
    )

    if duplicate_record:
        raise DuplicateSubjectError()

    percentage = round(
        (
            payload.marks
            / payload.out_of_marks
        ) * 100,
        2
    )

    status = (
        "Pass"
        if percentage >= 40
        else "Fail"
    )

    student_mark.semester = payload.semester
    student_mark.subject = payload.subject
    student_mark.marks = payload.marks
    student_mark.out_of_marks = payload.out_of_marks
    student_mark.percentage = percentage
    student_mark.status = status

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(student_mark)

    return student_mark

def delete_student_mark(
    db: Session,
    mark_id: int
):
    student_mark = (
        db.query(StudentMark)
        .filter(
            StudentMark.id == mark_id
        )
        .first()
    )

    if not student_mark:
        raise StudentMarkNotFoundError()

    try:
        db.delete(student_mark)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Student mark deleted successfully"
    }
