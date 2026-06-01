import { useState } from "react"

import StudentForm from "./components/StudentForm"
import ReportTable from "./components/ReportTable"

function App() {

    const [editingRecord, setEditingRecord] =
        useState(null)

    return (
        <>
            <h1>
                Student Marks Management System
            </h1>

            <StudentForm
                editingRecord={editingRecord}
                setEditingRecord={setEditingRecord}
            />

            <hr />

            <ReportTable
                setEditingRecord={setEditingRecord}
            />
        </>
    )
}

export default App