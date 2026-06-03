import api from "../services/api"
import { useState, useEffect, useRef } from "react"

const INITIAL_FORM_DATA = {
    id: null,
    student_name: "",
    dob: "",
    semester: "",
    subject: "",
    marks: "",
    out_of_marks: ""
}

const NUMERIC_HELPERS = {
    semester: "Enter number from 1 to 8.",
    marks: "Enter number greater than or equal to 0.",
    out_of_marks: "Enter number greater than 0."
}

function normalizeText(value) {
    return value.trim().toLowerCase()
}

function isDigitsOnly(value) {
    return /^\d+$/.test(value)
}

function validateForm(formData, existingMarks, editingId, requireAll = false) {
    const errors = {}

    const studentName = formData.student_name.trim()
    const semesterValue = formData.semester.trim()
    const subjectValue = formData.subject.trim()
    const marksValue = formData.marks.trim()
    const outOfMarksValue = formData.out_of_marks.trim()

    if (requireAll && !studentName) {
        errors.student_name = "Student name is required."
    }

    if (requireAll && !formData.dob) {
        errors.dob = "Date of birth is required."
    }

    if (requireAll && !subjectValue) {
        errors.subject = "Please select a subject."
    }

    if (!semesterValue) {
        if (requireAll) {
            errors.semester = "Semester is required."
        }
    } else if (!isDigitsOnly(semesterValue)) {
        errors.semester = "Semester must be a number from 1 to 8."
    } else {
        const semesterNumber = Number(semesterValue)

        if (semesterNumber < 1 || semesterNumber > 8) {
            errors.semester = "Semester must be a number from 1 to 8."
        }
    }

    if (!marksValue) {
        if (requireAll) {
            errors.marks = "Marks are required."
        }
    } else if (/^-/ .test(marksValue)) {
        errors.marks = "Marks cannot be negative."
    } else if (!isDigitsOnly(marksValue)) {
        errors.marks = "Marks must be a whole number."
    } else {
        const marksNumber = Number(marksValue)

        if (marksNumber < 0) {
            errors.marks = "Marks cannot be negative."
        }
    }

    if (!outOfMarksValue) {
        if (requireAll) {
            errors.out_of_marks = "Out of marks is required."
        }
    } else if (/^-/ .test(outOfMarksValue)) {
        errors.out_of_marks = "Out of marks must be greater than 0."
    } else if (!isDigitsOnly(outOfMarksValue)) {
        errors.out_of_marks = "Out of marks must be a whole number."
    } else {
        const outOfMarksNumber = Number(outOfMarksValue)

        if (outOfMarksNumber <= 0) {
            errors.out_of_marks = "Out of marks must be greater than 0."
        } else if (
            marksValue &&
            isDigitsOnly(marksValue) &&
            Number(marksValue) > outOfMarksNumber
        ) {
            errors.out_of_marks = "Out of marks cannot be less than marks."
        }
    }

    if (
        studentName &&
        semesterValue &&
        subjectValue &&
        !errors.semester &&
        !errors.subject
    ) {
        const semesterNumber = Number(semesterValue)

        const duplicateRecord = existingMarks.find((record) => {
            if (editingId && record.id === editingId) {
                return false
            }

            return (
                normalizeText(record.student_name) ===
                    normalizeText(studentName) &&
                Number(record.semester) === semesterNumber &&
                normalizeText(record.subject) === normalizeText(subjectValue)
            )
        })

        if (duplicateRecord) {
            errors.combo = `A record already exists for ${duplicateRecord.student_name} in Semester ${duplicateRecord.semester} for ${duplicateRecord.subject}.`
        }
    }

    return errors
}

function StudentForm({
    editingRecord,
    setEditingRecord,
    refreshKey,
    setRefreshKey
}) {
    const formCardRef = useRef(null)

    const [formData, setFormData] = useState(INITIAL_FORM_DATA)
    const [existingMarks, setExistingMarks] = useState([])
    const [submitAttempted, setSubmitAttempted] = useState(false)

    useEffect(() => {
        const loadExistingMarks = async () => {
            try {
                const response = await api.get(
                    "/student-marks",
                    {
                        params: {
                            page: 1,
                            page_size: 10000
                        }
                    }
                )

                setExistingMarks(response.data.items || [])
            } catch (error) {
                console.error(error)
            }
        }

        loadExistingMarks()
    }, [refreshKey])

    useEffect(() => {
        if (!editingRecord) {
            setFormData(INITIAL_FORM_DATA)
            setSubmitAttempted(false)
            return
        }

        setFormData({
            id: editingRecord.id,
            student_name: editingRecord.student_name,
            dob: "",
            semester: String(editingRecord.semester),
            subject: editingRecord.subject,
            marks: String(editingRecord.marks),
            out_of_marks: String(editingRecord.out_of_marks)
        })

        setSubmitAttempted(false)
    }, [editingRecord])

    useEffect(() => {
        if (!editingRecord) {
            return
        }

        formCardRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        })
    }, [editingRecord])

    const liveErrors = validateForm(
        formData,
        existingMarks,
        editingRecord?.id,
        submitAttempted
    )

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData({
            ...formData,
            [name]: value
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        setSubmitAttempted(true)

        const validationErrors = validateForm(
            formData,
            existingMarks,
            editingRecord?.id,
            true
        )

        if (Object.keys(validationErrors).length > 0) {
            return
        }

        try {
            if (editingRecord) {
                await api.put(
                    `/student-marks/${formData.id}`,
                    {
                        semester: Number(formData.semester),
                        subject: formData.subject,
                        marks: Number(formData.marks),
                        out_of_marks: Number(formData.out_of_marks)
                    }
                )

                alert("Record updated successfully")
                setRefreshKey(refreshKey + 1)
                setFormData(INITIAL_FORM_DATA)
                setEditingRecord(null)
                setSubmitAttempted(false)
            } else {
                const studentsResponse = await api.get("/students")

                const existingStudent = studentsResponse.data.find(
                    (student) =>
                        student.student_name === formData.student_name &&
                        student.dob === formData.dob
                )

                let studentId

                if (existingStudent) {
                    studentId = existingStudent.id
                } else {
                    const studentResponse = await api.post(
                        "/students",
                        {
                            student_name: formData.student_name,
                            dob: formData.dob
                        }
                    )

                    studentId = studentResponse.data.id
                }

                await api.post(
                    "/student-marks",
                    {
                        student_id: studentId,
                        semester: Number(formData.semester),
                        subject: formData.subject,
                        marks: Number(formData.marks),
                        out_of_marks: Number(formData.out_of_marks)
                    }
                )

                alert("Student mark saved successfully")
                setRefreshKey(refreshKey + 1)
                setFormData(INITIAL_FORM_DATA)
                setSubmitAttempted(false)
            }
        } catch (error) {
            console.error(error)

            const responseDetail = error?.response?.data?.detail

            const errorMessage =
                typeof responseDetail === "string"
                    ? responseDetail
                    : Array.isArray(responseDetail)
                        ? responseDetail
                            .map((entry) => entry?.msg || entry?.message || JSON.stringify(entry))
                            .join("; ")
                        : responseDetail?.msg || responseDetail?.message ||
                error?.response?.data?.message ||
                "Operation failed"

            alert(errorMessage)
        }
    }

    const studentNameHasError =
        Boolean(liveErrors.student_name) || Boolean(liveErrors.combo)
    const semesterHasError =
        Boolean(liveErrors.semester) || Boolean(liveErrors.combo)
    const subjectHasError =
        Boolean(liveErrors.subject) || Boolean(liveErrors.combo)

    return (
        <div className="card" ref={formCardRef}>
            <h2 className="student-form-title">Add Student Marks</h2>

            <form className="student-form" onSubmit={handleSubmit}>
                <div>
                    <label>Student Name</label>
                    <input
                        type="text"
                        name="student_name"
                        value={formData.student_name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        className={
                            studentNameHasError ? "input-error" : ""
                        }
                        aria-invalid={studentNameHasError}
                    />
                    {liveErrors.student_name ? (
                        <span className="field-message field-error">
                            {liveErrors.student_name}
                        </span>
                    ) : null}
                </div>

                <div>
                    <label>Date of Birth</label>
                    <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                        className={
                            liveErrors.dob ? "input-error" : ""
                        }
                        aria-invalid={Boolean(liveErrors.dob)}
                    />
                    {liveErrors.dob ? (
                        <span className="field-message field-error">
                            {liveErrors.dob}
                        </span>
                    ) : null}
                </div>

                <div>
                    <label>Semester</label>
                    <input
                        type="text"
                        name="semester"
                        value={formData.semester}
                        onChange={handleChange}
                        inputMode="numeric"
                        placeholder={NUMERIC_HELPERS.semester}
                        className={
                            semesterHasError ? "input-error" : ""
                        }
                        aria-invalid={semesterHasError}
                    />
                    {liveErrors.semester ? (
                        <span className="field-message field-error">
                            {liveErrors.semester}
                        </span>
                    ) : null}
                </div>

                <div>
                    <label>Subject</label>
                    <select
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className={
                            subjectHasError ? "input-error" : ""
                        }
                        aria-invalid={subjectHasError}
                    >
                        <option value="">Select Subject</option>
                        <option value="Physics">Physics</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Chemistry">Chemistry</option>
                        <option value="English">English</option>
                    </select>
                    {liveErrors.subject ? (
                        <span className="field-message field-error">
                            {liveErrors.subject}
                        </span>
                    ) : null}
                </div>

                {liveErrors.combo ? (
                    <div className="form-message form-error duplicate-message">
                        {liveErrors.combo}
                    </div>
                ) : null}

                <div>
                    <label>Marks</label>
                    <input
                        type="text"
                        name="marks"
                        value={formData.marks}
                        onChange={handleChange}
                        inputMode="numeric"
                        placeholder={NUMERIC_HELPERS.marks}
                        className={
                            liveErrors.marks ? "input-error" : ""
                        }
                        aria-invalid={Boolean(liveErrors.marks)}
                    />
                    {liveErrors.marks ? (
                        <span className="field-message field-error">
                            {liveErrors.marks}
                        </span>
                    ) : null}
                </div>

                <div>
                    <label>Out Of Marks</label>
                    <input
                        type="text"
                        name="out_of_marks"
                        value={formData.out_of_marks}
                        onChange={handleChange}
                        inputMode="numeric"
                        placeholder={NUMERIC_HELPERS.out_of_marks}
                        className={
                            liveErrors.out_of_marks ? "input-error" : ""
                        }
                        aria-invalid={Boolean(liveErrors.out_of_marks)}
                    />
                    {liveErrors.out_of_marks ? (
                        <span className="field-message field-error">
                            {liveErrors.out_of_marks}
                        </span>
                    ) : null}
                </div>

                <div className="form-actions student-form-actions">
                    <button type="submit">
                        {editingRecord ? "Update" : "Save"}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default StudentForm