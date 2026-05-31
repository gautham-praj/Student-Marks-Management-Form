from datetime import date

from pydantic import BaseModel, Field


class StudentCreate(BaseModel):
    student_name: str = Field(
        min_length=2,
        max_length=255
    )

    dob: date