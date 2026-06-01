from datetime import date

from pydantic import BaseModel


class StudentResponse(BaseModel):
    id: int
    student_name: str
    dob: date

    model_config = {
        "from_attributes": True
    }