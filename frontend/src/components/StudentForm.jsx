import api from "../services/api"
import { useState } from "react"

function StudentForm() {
    const [formData, setFormData] = useState({
        student_name: "",
        dob: "",
        semester: "",
        subject: "",
        marks: "",
        out_of_marks: ""
    })
    
    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        try {

            const studentsResponse = await api.get(
                "/students"
            )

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
                "Student mark saved successfully"
            )

        } catch (error) {

            console.error(error)

            alert(
                "Failed to save student mark"
            )
        }
    }

    return (
        <div>
            <h2>Add Student Marks</h2>

            <form onSubmit={handleSubmit}>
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

                <button type="submit">
                    Save
                </button>
            </form>
        </div>
    )
}

export default StudentForm