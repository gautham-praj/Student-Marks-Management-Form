from pydantic import BaseModel, Field, model_validator


class StudentMarkUpdate(BaseModel):
    semester: int = Field(
        ge=1,
        le=8
    )

    subject: str = Field(
        min_length=2,
        max_length=100
    )

    marks: int = Field(
        ge=0
    )

    out_of_marks: int = Field(
        gt=0
    )

    @model_validator(mode="after")
    def validate_marks(self):
        if self.out_of_marks < self.marks:
            raise ValueError(
                "Out of marks cannot be less than marks"
            )

        return self