import { useEffect, useState } from "react"
import api from "../services/api"

function ReportTable({
    setEditingRecord,
    refreshKey
}) {

    const [records, setRecords] = useState([])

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

    return (
        <div>
            <h2>Report</h2>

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

                    {records.map((record) => (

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