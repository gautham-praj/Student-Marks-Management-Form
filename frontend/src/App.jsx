import StudentForm from "./components/StudentForm"
import ReportTable from "./components/ReportTable"

function App() {
    return (
        <>
            <h1>
                Student Marks Management System
            </h1>

            <StudentForm />

            <hr />

            <ReportTable />
        </>
    )
}

export default App