import { useEffect, useState } from "react"
import api from "../services/api"

function ReportTable({
    setEditingRecord,
    refreshKey
}) {

    const [records, setRecords] = useState([])

    const [studentNameFilter, setStudentNameFilter] =
        useState("")

    const [semesterFilter, setSemesterFilter] =
        useState("")

    const loadRecords = async () => {

        try {

            const response = await api.get(
                "/student-marks"
            )

            setRecords(
                response.data.items
            )

        } catch (error) {

            console.error(error)
        }
    }

    const deleteRecord = async (id) => {

        const confirmed = window.confirm(
            "Delete this record?"
        )

        if (!confirmed) {
            return
        }

        try {

            await api.delete(
                `/student-marks/${id}`
            )

            loadRecords()

        } catch (error) {

            console.error(error)

            alert(
                "Failed to delete record"
            )
        }
    }

    useEffect(() => {
        loadRecords()
    }, [refreshKey])

    const filteredRecords =
        records.filter((record) => {

            const studentMatch =
                record.student_name
                    .toLowerCase()
                    .includes(
                        studentNameFilter
                            .toLowerCase()
                    )

            const semesterMatch =
                semesterFilter === ""
                ||
                record.semester ===
                Number(
                    semesterFilter
                )

            return (
                studentMatch
                &&
                semesterMatch
            )
        })

    return (
        <div>
            <h2>Report</h2>

            <div>

                <input
                    type="text"
                    placeholder="Filter by student name"
                    value={studentNameFilter}
                    onChange={(event) =>
                        setStudentNameFilter(
                            event.target.value
                        )
                    }
                />

                <input
                    type="number"
                    placeholder="Filter by semester"
                    value={semesterFilter}
                    onChange={(event) =>
                        setSemesterFilter(
                            event.target.value
                        )
                    }
                />

            </div>

            <h3>
                Grand Total:
                {
                    filteredRecords.reduce(
                        (
                            total,
                            record
                        ) =>
                            total +
                            record.marks,
                        0
                    )
                }
            </h3>

            <table border="1">
                <thead>
                    <tr>
                        <th>Select</th>
                        <th>Student Name</th>
                        <th>Date</th>
                        <th>Semester</th>
                        <th>Subject</th>
                        <th>Marks</th>
                        <th>Out Of Marks</th>
                        <th>Percentage</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {filteredRecords.map((record) => (

                        <tr key={record.id}>

                            <td>
                                <input
                                    type="checkbox"
                                />
                            </td>

                            <td>
                                {record.student_name}
                            </td>

                            <td>
                                {record.created_at}
                            </td>

                            <td>
                                {record.semester}
                            </td>

                            <td>
                                {record.subject}
                            </td>

                            <td>
                                {record.marks}
                            </td>

                            <td>
                                {record.out_of_marks}
                            </td>

                            <td>
                                {record.percentage}
                            </td>

                            <td>
                                {record.status}
                            </td>

                            <td>
                                <button
                                    onClick={() =>
                                        setEditingRecord(record)
                                    }
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() =>
                                        deleteRecord(record.id)
                                    }
                                >
                                    Delete
                                </button>
                            </td>

                        </tr>

                    ))}

                </tbody>
            </table>

        </div>
    )
}

export default ReportTable