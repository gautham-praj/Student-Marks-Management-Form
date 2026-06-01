from datetime import datetime

from pydantic import BaseModel


class StudentMarkReportItem(BaseModel):
    id: int
    student_id: int
    student_name: str
    created_at: datetime
    semester: int
    subject: str
    marks: int
    out_of_marks: int
    percentage: float
    status: str


class StudentMarkReportResponse(BaseModel):
    items: list[StudentMarkReportItem]

    total: int
    page: int
    page_size: int

    grand_total_marks: int
    grand_total_out_of_marks: int
    overall_percentage: float