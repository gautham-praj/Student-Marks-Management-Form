# Student Marks Management System

A full-stack student marks tracker with a FastAPI backend, PostgreSQL database, and a React frontend.

## What it does

- Adds students and their marks.
- Edits and deletes mark records.
- Prevents duplicate student, semester, and subject combinations.
- Validates semester, marks, and out-of-marks values in the form.
- Shows a paginated report with sorting and filters.
- Lets you select records, move them into a separate list, and generate a PDF report.

## Tech Stack

- Backend: FastAPI, SQLAlchemy, Alembic, PostgreSQL
- Frontend: React, Vite, Axios
- PDF export: jsPDF, jspdf-autotable

## Project Structure

```text
backend/
  app/
    api/
    database/
    exceptions/
    models/
    schemas/
    services/
  alembic/
  alembic.ini
  requirements.txt
frontend/
  src/
    components/
    services/
```

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer
- PostgreSQL

## Backend Setup

1. Create a virtual environment and install dependencies.

```bash
cd backend
pip install -r requirements.txt
```

2. Set the database environment variables used by the app.

```env
DB_USER=your_user
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_marks
```

3. Run the database migrations.

```bash
alembic upgrade head
```

4. Start the API server.

```bash
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`.

## Frontend Setup

1. Install dependencies.

```bash
cd frontend
npm install
```

2. Start the development server.

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## API Endpoints

- `POST /students` creates a student.
- `GET /students` lists students.
- `POST /student-marks` creates a mark record.
- `GET /student-marks` returns the report with pagination, filters, and sorting.
- `PUT /student-marks/{mark_id}` updates a mark record.
- `DELETE /student-marks/{mark_id}` deletes a mark record.

## Validation Rules

- Semester must be a number from 1 to 8.
- Marks must be 0 or greater.
- Out of marks must be greater than 0.
- Out of marks cannot be less than marks.
- The same student cannot have the same semester and subject saved more than once.

## Notes

- The frontend is configured to call the API at `http://localhost:8000`.
- CORS is enabled for `http://localhost:5173` during local development.
