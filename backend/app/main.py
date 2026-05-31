from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def root():
    return {
        "message": "Student Marks Management System API"
    }