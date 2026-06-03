import api from "../services/api"
import { useState, useEffect } from "react"

function StudentForm({
    editingRecord,
    setEditingRecord,
    refreshKey,
    setRefreshKey
}) {
    const [formData, setFormData] = useState({
        id: null,
        student_name: "",
        dob: "",
        semester: "",
        subject: "",
        marks: "",
        out_of_marks: ""
    })

    useEffect(() => {

        if (!editingRecord) {
            return
        }

        setFormData({
            id: editingRecord.id,
            student_name: editingRecord.student_name,
            dob: "",
            semester: editingRecord.semester,
            subject: editingRecord.subject,
            marks: editingRecord.marks,
            out_of_marks: editingRecord.out_of_marks
        })

    }, [editingRecord])    

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        })
    }

    const handleSubmit = async (event) => {

        event.preventDefault()

        try {

            if (editingRecord) {

                await api.put(
                    `/student-marks/${formData.id}`,
                    {
                        semester: Number(
                            formData.semester
                        ),
                        subject: formData.subject,
                        marks: Number(
                            formData.marks
                        ),
                        out_of_marks: Number(
                            formData.out_of_marks
                        )
                    }
                )

                alert(
                    "Record updated successfully"
                )
                setRefreshKey(refreshKey + 1)
                setFormData({
                    id: null,
                    student_name: "",
                    dob: "",
                    semester: "",
                    subject: "",
                    marks: "",
                    out_of_marks: ""
                })

                setEditingRecord(null)

            } else {

                const studentsResponse =
                    await api.get("/students")

                const existingStudent =
                    studentsResponse.data.find(
                        (student) =>
                            student.student_name === formData.student_name &&
                            student.dob === formData.dob
                    )

                let studentId

                if (existingStudent) {

                    studentId = existingStudent.id

                } else {

                    const studentResponse =
                        await api.post(
                            "/students",
                            {
                                student_name:
                                    formData.student_name,
                                dob:
                                    formData.dob
                            }
                        )

                    studentId =
                        studentResponse.data.id
                }

                await api.post(
                    "/student-marks",
                    {
                        student_id:
                            studentId,
                        semester:
                            Number(
                                formData.semester
                            ),
                        subject:
                            formData.subject,
                        marks:
                            Number(
                                formData.marks
                            ),
                        out_of_marks:
                            Number(
                                formData.out_of_marks
                            )
                    }
                )

                alert(
                    "Student mark saved successfully"
                )
                setRefreshKey(refreshKey + 1)
                setFormData({
                    id: null,
                    student_name: "",
                    dob: "",
                    semester: "",
                    subject: "",
                    marks: "",
                    out_of_marks: ""
                })
            }

        } catch (error) {

            console.error(error)

            alert(
                "Operation failed"
            )
        }
    }

    return (
        <div className="card">
            <h2 className="student-form-title">Add Student Marks</h2>

            <form className="student-form" onSubmit={handleSubmit}>
                <div>
                    <label>Student Name</label>
                    <input
                        type="text"
                        name="student_name"
                        value={formData.student_name}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Date of Birth</label>
                    <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Semester</label>
                    <input
                        type="text"
                        name="semester"
                        value={formData.semester}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Subject</label>
                    <select
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                    >
                        <option value="">
                            Select Subject
                        </option>
                        <option value="Physics">
                            Physics
                        </option>
                        <option value="Mathematics">
                            Mathematics
                        </option>
                        <option value="Chemistry">
                            Chemistry
                        </option>
                        <option value="English">
                            English
                        </option>
                    </select>
                </div>

                <div>
                    <label>Marks</label>
                    <input
                        type="number"
                        name="marks"
                        value={formData.marks}
                        onChange={handleChange}
                    />
                </div>

                <div>
                    <label>Out Of Marks</label>
                    <input
                        type="number"
                        name="out_of_marks"
                        value={formData.out_of_marks}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-actions student-form-actions">
                    <button type="submit">
                        {
                            editingRecord
                                ? "Update"
                                : "Save"
                        }
                    </button>
                </div>
            </form>
        </div>
    )
}

export default StudentForm