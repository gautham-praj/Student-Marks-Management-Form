import { useState } from "react"

import StudentForm from "./components/StudentForm"
import ReportTable from "./components/ReportTable"

function App() {

    const [editingRecord, setEditingRecord] =
        useState(null)

    const [refreshKey, setRefreshKey] =
        useState(0)

    return (
        <>
            <h1>
                Student Marks Management System
            </h1>

            <StudentForm
                editingRecord={editingRecord}
                setEditingRecord={setEditingRecord}
                refreshKey={refreshKey}
                setRefreshKey={setRefreshKey}
            />

            <hr />

            <ReportTable
                setEditingRecord={setEditingRecord}
                refreshKey={refreshKey}
            />
        </>
    )
}

export default App