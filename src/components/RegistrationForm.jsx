// components/RegistrationForm.jsx
import React, { useState } from "react";
import { Form, Button, Card, Row, Col, Alert } from "react-bootstrap";
import FaceCapture from "./FaceCapture";

const RegistrationForm = ({ addStudent, setActivePage }) => {
    const [studentInfo, setStudentInfo] = useState({
        name: "",
        studentId: "",
        className: "",
    });
    const [faceDescriptor, setFaceDescriptor] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setStudentInfo({ ...studentInfo, [name]: value });
    };

    const handleFaceCapture = (descriptor) => {
        setFaceDescriptor(descriptor);
        setError("");
    };

    // components/RegistrationForm.jsx - Phần hàm handleSubmit đã được cập nhật
    // components/RegistrationForm.jsx - Sửa lại hàm handleSubmit
    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate form
        if (
            !studentInfo.name ||
            !studentInfo.studentId ||
            !studentInfo.className
        ) {
            setError("Vui lòng điền đầy đủ thông tin sinh viên!");
            return;
        }

        if (!faceDescriptor) {
            setError("Vui lòng chụp ảnh khuôn mặt trước khi đăng ký!");
            return;
        }

        // Create new student object - Chuyển đổi face descriptor thành mảng JavaScript thông thường
        const descriptorArray = Array.from(faceDescriptor);

        const newStudent = {
            ...studentInfo,
            faceDescriptor: descriptorArray, // Lưu toàn bộ descriptor dưới dạng mảng JavaScript thông thường
            id: Date.now().toString(),
            registeredDate: new Date().toISOString(),
            attendanceRecords: [],
        };

        console.log("Student data to be saved:", newStudent);

        // Add student to the list through the parent component function
        addStudent(newStudent);

        // Kiểm tra xem dữ liệu đã được lưu chưa
        setTimeout(() => {
            const savedStudents = localStorage.getItem("students");
            console.log(
                "Verification - Current localStorage data:",
                savedStudents
            );
        }, 500);

        // Reset the form
        setStudentInfo({
            name: "",
            studentId: "",
            className: "",
        });
        setFaceDescriptor(null);

        // Show success message
        setSuccess("Đăng ký sinh viên thành công!");
        setTimeout(() => {
            setSuccess("");
        }, 3000);
    };

    return (
        <Row className="justify-content-center">
            <Col md={8}>
                <Card>
                    <Card.Header as="h5" className="text-center">
                        Đăng ký sinh viên
                    </Card.Header>
                    <Card.Body>
                        {error && <Alert variant="danger">{error}</Alert>}
                        {success && <Alert variant="success">{success}</Alert>}

                        <Form onSubmit={handleSubmit}>
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Họ và tên</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="name"
                                            value={studentInfo.name}
                                            onChange={handleInputChange}
                                            placeholder="Nhập họ và tên"
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Mã số sinh viên</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="studentId"
                                            value={studentInfo.studentId}
                                            onChange={handleInputChange}
                                            placeholder="Nhập mã số sinh viên"
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Lớp</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="className"
                                            value={studentInfo.className}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên lớp"
                                        />
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <FaceCapture
                                        onCapture={handleFaceCapture}
                                    />
                                    {faceDescriptor && (
                                        <div className="text-center mt-2">
                                            <span className="text-success">
                                                ✓ Đã chụp ảnh khuôn mặt
                                            </span>
                                        </div>
                                    )}
                                </Col>
                            </Row>

                            <div className="d-grid gap-2 mt-3">
                                <Button variant="primary" type="submit">
                                    Đăng ký
                                </Button>
                                {/* // Thêm nút này vào dưới nút Submit trong */}
                                {/* RegistrationForm.jsx */}
                                {/* <Button
                                    variant="outline-secondary"
                                    className="mt-2"
                                    onClick={() => {
                                        // Test localStorage functionality
                                        const testData = {
                                            test:
                                                "Data test " +
                                                new Date().toISOString(),
                                        };
                                        localStorage.setItem(
                                            "testStorage",
                                            JSON.stringify(testData)
                                        );
                                        const retrieved =
                                            localStorage.getItem("testStorage");
                                        console.log(
                                            "Test localStorage - saved:",
                                            testData
                                        );
                                        console.log(
                                            "Test localStorage - retrieved:",
                                            retrieved
                                        );
                                        alert(
                                            "Dữ liệu test đã được lưu: " +
                                                JSON.stringify(testData) +
                                                "\nDữ liệu đọc lại: " +
                                                retrieved
                                        );
                                    }}
                                >
                                    Kiểm tra localStorage
                                </Button> */}
                            </div>
                        </Form>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default RegistrationForm;
