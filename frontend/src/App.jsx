import { useState } from "react"

import './App.css'
import StudentForm from "./components/StudentForm"
import ReportTable from "./components/ReportTable"

function App() {

    const [editingRecord, setEditingRecord] =
        useState(null)

    const [refreshKey, setRefreshKey] =
        useState(0)

    return (
        <div className="container">
            <div className="card page-title-card">
                <h1>
                    Student Marks Management System
                </h1>
            </div>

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
        </div>
    )
}

export default App