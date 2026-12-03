// AI STUDENT ATTENDANCE SYSTEM

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

let students = loadData("students");
let attendance = loadData("attendance");

function getToday() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + month + "-" + day;
}

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

function showSection(sectionId) {
    document.querySelectorAll(".page").forEach(page => {
        page.style.display = "none";
    });

    const section = document.getElementById(sectionId);

    if (section) {
        section.style.display = "block";
    }
}

function addStudent(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const department = document.getElementById("department").value;
    const year = document.getElementById("year").value;
    const email = document.getElementById("email").value.trim();

    if (!name || !id) {
        alert("Please enter student name and ID.");
        return;
    }

    if (students.some(student => student.id === id)) {
        alert("Student ID already exists!");
        return;
    }

    students.push({ name, id, department, year, email });

    saveData();
    updateSystem();

    document.getElementById("studentForm").reset();
    alert("Student registered successfully!");
}

function displayStudents() {
    const table = document.getElementById("studentTable");

    if (!table) return;

    table.innerHTML = "";

    students.forEach((student, index) => {
        const row = document.createElement("tr");

        [student.name, student.id, student.department, student.year, student.email]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "";
                row.appendChild(cell);
            });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteStudent(index);

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });

    updateStudentSelect();
    filterStudents();
}

function deleteStudent(index) {
    if (confirm("Are you sure you want to delete this student?")) {
        const removed = students.splice(index, 1)[0];
        attendance = attendance.filter(record => record.studentId !== removed.id);
        saveData();
        updateSystem();
    }
}

function filterStudents() {
    const input = document.getElementById("searchStudent");
    const search = input ? input.value.toLowerCase() : "";

    document.querySelectorAll("#studentTable tr").forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(search)
            ? ""
            : "none";
    });
}

function updateStudentSelect() {
    const select = document.getElementById("attendanceStudent");

    if (!select) return;

    select.innerHTML = '<option value="">Select Student</option>';

    students.forEach(student => {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent = student.name + " (" + student.id + ")";
        select.appendChild(option);
    });
}

function markAttendance() {
    const studentId = document.getElementById("attendanceStudent").value;
    const status = document.getElementById("attendanceStatus").value;

    if (!studentId) {
        alert("Please select a student.");
        return;
    }

    const today = getToday();

    const alreadyMarked = attendance.some(record =>
        record.studentId === studentId && record.date === today
    );

    if (alreadyMarked) {
        alert("Attendance already marked for today!");
        return;
    }

    attendance.push({ studentId, status, date: today });

    saveData();
    updateSystem();

    alert("Attendance marked successfully!");
}

function fillAttendanceTable(table, records) {
    table.innerHTML = "";

    records.forEach(record => {
        const student = students.find(s => s.id === record.studentId);
        const row = document.createElement("tr");

        [
            student ? student.name : "Deleted student",
            record.studentId,
            record.status,
            record.date
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

function displayAttendance() {
    const table = document.getElementById("attendanceTable");

    if (!table) return;

    fillAttendanceTable(table, attendance);
}

function updateDashboard() {
    const today = getToday();

    const todayRecords = attendance.filter(a => a.date === today);

    const present = todayRecords.filter(a => a.status === "Present").length;
    const absent = todayRecords.filter(a => a.status === "Absent").length;
    const late = todayRecords.filter(a => a.status === "Late").length;

    setText("totalStudents", students.length);
    setText("presentCount", present);
    setText("absentCount", absent);
    setText("lateCount", late);
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function generateReport() {
    const dateInput = document.getElementById("reportDate");
    const reportTable = document.getElementById("reportTable");

    if (!dateInput || !reportTable || !dateInput.value) {
        alert("Please select a date.");
        return;
    }

    const records = attendance.filter(record => record.date === dateInput.value);
    fillAttendanceTable(reportTable, records);
}

function exportReport() {
    const dateInput = document.getElementById("reportDate");
    const selectedDate = dateInput ? dateInput.value : "";

    const records = selectedDate
        ? attendance.filter(record => record.date === selectedDate)
        : attendance;

    if (records.length === 0) {
        alert("No attendance records to export.");
        return;
    }

    let csv = "Name,Student ID,Status,Date\n";

    records.forEach(record => {
        const student = students.find(s => s.id === record.studentId);

        const values = [
            student ? student.name : "Deleted student",
            record.studentId,
            record.status,
            record.date
        ];

        csv += values.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",") + "\n";
    });

    const file = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = selectedDate
        ? "attendance-" + selectedDate + ".csv"
        : "attendance-report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

function updateSystem() {
    displayStudents();
    displayAttendance();
    updateDashboard();
}

document.addEventListener("DOMContentLoaded", function() {
    updateSystem();
    showSection("dashboard");
});
