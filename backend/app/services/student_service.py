from sqlalchemy.orm import Session
from app.models.student import Student
from app.schemas.student import StudentCreate

def get_students(
    db: Session
):
    return (
        db.query(Student)
        .order_by(
            Student.student_name.asc()
        )
        .all()
    )