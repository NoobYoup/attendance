// App.jsx
import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import RegistrationForm from "./components/RegistrationForm";
import AttendanceSystem from "./components/AttendanceSystem";
import StudentList from "./components/StudentList";

function App() {
    const [activePage, setActivePage] = useState("register");
    const [students, setStudents] = useState([]);

    useEffect(() => {
        try {
            // Kiểm tra xem localStorage có hoạt động không
            localStorage.setItem("test", "test");
            localStorage.removeItem("test");
            console.log("localStorage is working");
        } catch (e) {
            console.error("localStorage is not available", e);
            alert(
                "Trình duyệt của bạn không hỗ trợ hoặc đã tắt localStorage. Dữ liệu sẽ không được lưu lại sau khi làm mới trang."
            );
        }
    }, []);

    // Load students from localStorage on component mount
    useEffect(() => {
        try {
            const savedStudents = localStorage.getItem("students");
            if (savedStudents) {
                try {
                    const parsedStudents = JSON.parse(savedStudents);
                    setStudents(parsedStudents);
                    console.log(
                        "Loaded students from localStorage:",
                        parsedStudents
                    );
                } catch (parseError) {
                    console.error("Error parsing students JSON:", parseError);
                    // Nếu dữ liệu bị hỏng, bắt đầu với mảng rỗng
                    setStudents([]);
                }
            }
        } catch (error) {
            console.error("Error loading students from localStorage:", error);
        }
    }, []);

    // Save students to localStorage whenever the students state changes
    useEffect(() => {
        try {
            if (students.length > 0) {
                const studentsJSON = JSON.stringify(students);
                localStorage.setItem("students", studentsJSON);
                console.log("Saved students to localStorage:", students);

                // Kiểm tra xác nhận
                const verification = localStorage.getItem("students");
                if (verification) {
                    console.log("Verification successful - Data was stored");
                }
            }
        } catch (error) {
            console.error("Error saving students to localStorage:", error);
            alert("Có lỗi khi lưu dữ liệu vào localStorage: " + error.message);
        }
    }, [students]);

    // Kiểm tra localStorage có đang hoạt động không
    const testLocalStorage = () => {
        try {
            const testKey = "test_storage_" + Date.now();
            localStorage.setItem(testKey, "test value");
            const readValue = localStorage.getItem(testKey);
            localStorage.removeItem(testKey);

            return readValue === "test value";
        } catch (error) {
            console.error("localStorage test failed:", error);
            return false;
        }
    };

    // Sửa đổi useEffect đầu tiên trong App.jsx để sử dụng hàm test này
    useEffect(() => {
        const isLocalStorageWorking = testLocalStorage();

        if (!isLocalStorageWorking) {
            alert(
                "Trình duyệt của bạn không hỗ trợ hoặc đã tắt localStorage. Dữ liệu sẽ không được lưu lại sau khi làm mới trang."
            );
        } else {
            console.log("localStorage is working properly");
        }
    }, []);

    const addStudent = (student) => {
        console.log("Adding new student:", student);
        const updatedStudents = [...students, student];
        setStudents(updatedStudents);
    };

    const renderPage = () => {
        switch (activePage) {
            case "register":
                return (
                    <RegistrationForm
                        addStudent={addStudent}
                        setActivePage={setActivePage}
                    />
                );
            case "attendance":
                return <AttendanceSystem students={students} />;
            case "students":
                return <StudentList students={students} />;
            default:
                return (
                    <RegistrationForm
                        addStudent={addStudent}
                        setActivePage={setActivePage}
                    />
                );
        }
    };

    return (
        <Container fluid>
            <Row className="header bg-primary text-white p-3 mb-4">
                <Col>
                    <h1 className="text-center">
                        Hệ thống điểm danh bằng nhận diện khuôn mặt
                    </h1>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col className="d-flex justify-content-center">
                    <div className="btn-group">
                        <button
                            className={`btn ${
                                activePage === "register"
                                    ? "btn-primary"
                                    : "btn-outline-primary"
                            }`}
                            onClick={() => setActivePage("register")}
                        >
                            Đăng ký sinh viên
                        </button>
                        <button
                            className={`btn ${
                                activePage === "attendance"
                                    ? "btn-primary"
                                    : "btn-outline-primary"
                            }`}
                            onClick={() => setActivePage("attendance")}
                        >
                            Điểm danh
                        </button>
                        <button
                            className={`btn ${
                                activePage === "students"
                                    ? "btn-primary"
                                    : "btn-outline-primary"
                            }`}
                            onClick={() => setActivePage("students")}
                        >
                            Danh sách sinh viên
                        </button>
                    </div>
                </Col>
            </Row>

            <Row>
                <Col>{renderPage()}</Col>
            </Row>
        </Container>
    );
}

export default App;
