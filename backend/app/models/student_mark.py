from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
    func,
    CheckConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class StudentMark(Base):
    __tablename__ = "student_marks"

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "semester",
            "subject",
            name="uq_student_semester_subject"
        ),
        CheckConstraint(
        "out_of_marks >= marks",
        name="chk_marks_limit"
    ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id"),
        nullable=False
    )

    semester: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    subject: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    marks: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    out_of_marks: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    percentage: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now()
    )

    student = relationship(
        "Student",
        back_populates="marks"
    )