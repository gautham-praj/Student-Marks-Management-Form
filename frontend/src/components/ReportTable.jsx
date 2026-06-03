import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

import { useEffect, useState } from "react"
import api from "../services/api"

function ReportTable({
    setEditingRecord,
    refreshKey
}) {

    const [records, setRecords] = useState([])

    const [selectedRecords,
        setSelectedRecords] =
        useState([])

    const [movedRecords,
        setMovedRecords] =
        useState([])

    const [showFilters, setShowFilters] =
        useState(false)

    const [studentNameFilter, setStudentNameFilter] =
        useState("")

    const [semesterFilter, setSemesterFilter] =
        useState("")

    const [subjectFilter, setSubjectFilter] =
        useState("")

    const [statusFilter, setStatusFilter] =
        useState("")

    const [sortBy, setSortBy] =
        useState("")

    const [sortOrder, setSortOrder] =
        useState("asc")

    const [page, setPage] =
        useState(1)

    const [totalPages, setTotalPages] =
        useState(1)
    
    const [grandTotalMarks,
        setGrandTotalMarks] =
        useState(0)

    const [overallPercentage,
        setOverallPercentage] =
        useState(0)

    const loadRecords = async () => {

        try {

            const response = await api.get(
                "/student-marks",
                {
                    params: {

                        page: page,

                        page_size: 10,

                        student_name:
                            studentNameFilter || undefined,

                        semester:
                            semesterFilter || undefined,

                        subject:
                            subjectFilter || undefined,

                        status:
                            statusFilter || undefined,

                        sort_by:
                            sortBy || undefined,

                        order:
                            sortOrder
                    }
                }
            )

            setRecords(
                response.data.items
            )

            setGrandTotalMarks(
                response.data.grand_total_marks
            )

            setOverallPercentage(
                response.data.overall_percentage
            )

            setTotalPages(
                Math.ceil(
                    response.data.total
                    /
                    response.data.page_size
                )
            )

        } catch (error) {

            console.error(error)
        }
    }

    const clearFilters = () => {
        setStudentNameFilter("")
        setSemesterFilter("")
        setSubjectFilter("")
        setStatusFilter("")
        setPage(1)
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

    const handleCheckboxChange = (
        record
    ) => {

        if (
            movedRecords.length > 0
        ) {

            const movedStatus =
                movedRecords[0]
                    .status

            if (
                movedStatus !==
                record.status
            ) {

                alert(
                    `Only ${movedStatus} students can be selected`
                )

                return
            }
        }

        const alreadySelected =
            selectedRecords.some(
                (selected) =>
                    selected.id ===
                    record.id
            )

        if (alreadySelected) {

            setSelectedRecords(
                selectedRecords.filter(
                    (selected) =>
                        selected.id !==
                        record.id
                )
            )

            return
        }

        if (
            selectedRecords.length > 0
        ) {

            const existingStatus =
                selectedRecords[0]
                    .status

            if (
                existingStatus !==
                record.status
            ) {

                alert(
                    "Cannot select Pass and Fail students together"
                )

                return
            }
        }

        setSelectedRecords([
            ...selectedRecords,
            record
        ])
    }

    const generatePdf = () => {

        if (movedRecords.length === 0) {

            alert(
                "Please move students before generating PDF"
            )

            return
        }

        const doc = new jsPDF()

        const statusType =
            movedRecords[0].status

        const today =
            new Date()
                .toLocaleDateString()

        const totalMarks =
            movedRecords.reduce(
                (total, record) =>
                    total + record.marks,
                0
            )

        const totalOutOfMarks =
            movedRecords.reduce(
                (total, record) =>
                    total +
                    record.out_of_marks,
                0
            )

        const overallPercentage =
            totalOutOfMarks > 0
                ? (
                    totalMarks
                    /
                    totalOutOfMarks
                ) * 100
                : 0

        // Title

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.setFontSize(18)

        doc.text(
            "STUDENT MARKS REPORT",
            105,
            20,
            {
                align: "center"
            }
        )

        // Line below title

        doc.line(
            14,
            28,
            196,
            28
        )

        // Summary Section

        doc.setFontSize(12)

        let y = 40

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.text(
            "Status Category:",
            14,
            y
        )

        doc.setFont(
            "helvetica",
            "normal"
        )

        doc.text(
            `${statusType}`,
            60,
            y
        )

        y += 10

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.text(
            "Generated On:",
            14,
            y
        )

        doc.setFont(
            "helvetica",
            "normal"
        )

        doc.text(
            `${today}`,
            60,
            y
        )

        y += 10

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.text(
            "Student Count:",
            14,
            y
        )

        doc.setFont(
            "helvetica",
            "normal"
        )

        doc.text(
            `${movedRecords.length}`,
            60,
            y
        )

        y += 10

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.text(
            "Grand Total Marks:",
            14,
            y
        )

        doc.setFont(
            "helvetica",
            "normal"
        )

        doc.text(
            `${totalMarks}`,
            60,
            y
        )

        y += 10

        doc.setFont(
            "helvetica",
            "bold"
        )

        doc.text(
            "Overall Percentage:",
            14,
            y
        )

        doc.setFont(
            "helvetica",
            "normal"
        )

        doc.text(
            `${overallPercentage.toFixed(2)}%`,
            60,
            y
        )

        // Line above table

        doc.line(
            14,
            y + 8,
            196,
            y + 8
        )

        autoTable(
            doc,
            {
                startY: y + 15,

                head: [[
                    "Student Name",
                    "DOB",
                    "Semester",
                    "Subject",
                    "Marks",
                    "Out Of Marks",
                    "Percentage",
                    "Status"
                ]],

                body:
                    movedRecords.map(
                        (record) => [

                            record.student_name,

                            record.dob,

                            record.semester,

                            record.subject,

                            record.marks,

                            record.out_of_marks,

                            record.percentage,

                            record.status
                        ]
                    )
            }
        )

        const pageHeight =
            doc.internal.pageSize.height

        doc.setFontSize(9)

        doc.setFont(
            "helvetica",
            "italic"
        )

        doc.text(
            "Generated by Student Marks Management System",
            105,
            pageHeight - 10,
            {
                align: "center"
            }
        )

        doc.save(
            "student_marks_report.pdf"
        )
    }

    const getSortIcon = (column) => {

        if (sortBy !== column) {
            return " ↕"
        }

        return sortOrder === "asc"
            ? " ↑"
            : " ↓"
    }

    const handleSort = (column) => {

        setPage(1)

        if (sortBy === column) {

            setSortOrder(
                sortOrder === "asc"
                    ? "desc"
                    : "asc"
            )

        } else {

            setSortBy(column)

            setSortOrder("asc")
        }
    }

    useEffect(() => {
        loadRecords()
    }, [
        refreshKey,

        page,

        sortBy,
        sortOrder,

        studentNameFilter,
        semesterFilter,
        subjectFilter,
        statusFilter
    ])

    

    return (
        <div className="card report-card">
            <h2>Report</h2>

            <div className="report-summary">
                <h3>
                    Grand Total: {grandTotalMarks}
                </h3>

                <p>
                    Overall Percentage: {overallPercentage}%
                </p>
            </div>

            <div className="filter-actions">
                <button
                    className="summary-button"
                    onClick={() =>
                        setShowFilters(
                            !showFilters
                        )
                    }
                >
                    {
                        showFilters
                            ? "Hide Filters"
                            : "Show Filters"
                    }
                </button>

                {showFilters ? (
                    <button
                        className="summary-button clear-filters-button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                ) : null}
            </div>

            {
                showFilters && (

                    <div className="card filters-card">

                        <div>
                            <label>
                                Student Name
                            </label>

                            <input
                                type="text"
                                value={
                                    studentNameFilter
                                }
                                onChange={(event) => {
                                    setStudentNameFilter(
                                        event.target.value
                                    )

                                    setPage(1)
                                }}
                            />
                        </div>

                        <div>
                            <label>
                                Semester
                            </label>

                            <select
                                value={
                                    semesterFilter
                                }
                                onChange={(event) => {
                                    setSemesterFilter(
                                        event.target.value
                                    )

                                    setPage(1)
                                }}
                            >
                                <option value="">
                                    All
                                </option>

                                {[1,2,3,4,5,6,7,8]
                                    .map(
                                        semester => (
                                            <option
                                                key={
                                                    semester
                                                }
                                                value={
                                                    semester
                                                }
                                            >
                                                {
                                                    semester
                                                }
                                            </option>
                                        )
                                    )}
                            </select>
                        </div>

                        <div>
                            <label>
                                Subject
                            </label>

                            <select
                                value={
                                    subjectFilter
                                }
                                onChange={(event) => {
                                    setSubjectFilter(
                                        event.target.value
                                    )
                                    setPage(1)
                                }}
                            >
                                <option value="">
                                    All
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
                            <label>
                                Status
                            </label>

                            <select
                                value={
                                    statusFilter
                                }
                                onChange={(event) => {
                                    setStatusFilter(
                                        event.target.value
                                    )
                                    setPage(1)
                                }}
                            >
                                <option value="">
                                    All
                                </option>

                                <option value="Pass">
                                    Pass
                                </option>

                                <option value="Fail">
                                    Fail
                                </option>
                            </select>
                        </div>

                    </div>
                )
            }            

            <div className="table-scroll">
            <table className="data-table">
                <thead>
                    <tr>
                        <th>Select</th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "student_name"
                                )
                            }
                        >
                            Student Name
                            {getSortIcon("student_name")}
                        </th>
                        <th
                            onClick={() =>
                                handleSort("dob")
                            }
                        >
                            Date of Birth
                            {getSortIcon("dob")}
                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "semester"
                                )
                            }
                        >
                            Semester
                            {getSortIcon("semester")}    
                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "subject"
                                )
                            }
                        >
                            Subject
                            {getSortIcon("subject")}
                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "marks"
                                )
                            }
                        >
                            Marks
                            {getSortIcon("marks")}
                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "out_of_marks"
                                )
                            }
                        >
                            Out Of Marks
                            {getSortIcon("out_of_marks")}
                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "percentage"
                                )
                            }
                        >
                            Percentage
                            {getSortIcon("percentage")}

                        </th>
                        <th
                            onClick={() =>
                                handleSort(
                                    "status"
                                )
                            }
                        >
                            Status
                            {getSortIcon("status")}
                        </th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {records.map((record) => (

                        <tr key={record.id}>

                            <td>
                                <input
                                    type="checkbox"

                                    checked={
                                        selectedRecords.some(
                                            (selected) =>
                                                selected.id === record.id
                                        )
                                        ||
                                        movedRecords.some(
                                            (moved) =>
                                                moved.id === record.id
                                        )
                                    }

                                    disabled={
                                        movedRecords.some(
                                            (moved) =>
                                                moved.id === record.id
                                        )
                                    }

                                    onChange={() =>
                                        handleCheckboxChange(
                                            record
                                        )
                                    }
                                />
                            </td>

                            <td>
                                {record.student_name}
                            </td>

                            <td>
                                {record.dob}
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
                                <span
                                    className={
                                        record.status === "Pass"
                                            ? "pass"
                                            : "fail"
                                    }
                                >
                                    {record.status}
                                </span>
                            </td>

                            <td>
                                <div className="action-buttons">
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
                                </div>
                            </td>

                        </tr>

                    ))}

                </tbody>
            </table>
            </div>
            
            <div className="move-selected-wrap">
                <button
                    onClick={() => {

                        setMovedRecords([
                            ...movedRecords,

                            ...selectedRecords.filter(
                                (record) =>
                                    !movedRecords.some(
                                        (moved) =>
                                            moved.id ===
                                            record.id
                                    )
                            )
                        ])

                        setSelectedRecords([])
                    }}
                >
                    Move Selected
                </button>
            </div>

            <div className="pagination-wrap">

            <button
                disabled={page === 1}
                onClick={() =>
                    setPage(
                        page - 1
                    )
                }
            >
                Previous
            </button>

            <span>
                Page {page} of {totalPages}
            </span>

            <button
                disabled={
                    page === totalPages
                }
                onClick={() =>
                    setPage(
                        page + 1
                    )
                }
            >
                Next
            </button>

        </div>

        <hr />

            <div className="selected-table-wrap">
                <h2>
                    Selected Students

                    {
                        movedRecords.length > 0 &&
                        ` (${movedRecords[0].status})`
                    }
                </h2>

                <div className="table-scroll">
                <table className="data-table selected-table">

                <thead>
                    <tr>

                        <th>
                            Student Name
                        </th>

                        <th>
                            Date of Birth
                        </th>

                        <th>
                            Semester
                        </th>

                        <th>
                            Subject
                        </th>

                        <th>
                            Marks
                        </th>

                        <th>
                            Out Of Marks
                        </th>

                        <th>
                            Percentage
                        </th>

                        <th>
                            Status
                        </th>

                    </tr>
                </thead>

                <tbody>

                    {
                        movedRecords.map(
                            (record) => (

                               <tr
                                    key={record.id}
                                >

                                    <td>
                                        {record.student_name}
                                    </td>

                                    <td>
                                        {record.dob}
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
                                        <span
                                            className={
                                                record.status === "Pass"
                                                    ? "pass"
                                                    : "fail"
                                            }
                                        >
                                            {record.status}
                                        </span>
                                    </td>

                                </tr>
                            )
                        )
                    }

                </tbody>

                </table>
                </div>

                <div className="selected-table-actions">
                    <button
                        onClick={() =>
                            setMovedRecords([])
                        }
                    >
                        Clear Moved Students
                    </button>

                    <button
                        onClick={generatePdf}
                    >
                        Generate PDF
                    </button>
                </div>
            </div>

        </div>
    )
}

export default ReportTable