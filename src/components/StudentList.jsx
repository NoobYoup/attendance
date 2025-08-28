// components/StudentList.jsx
import React from "react";
import { Card, Table, Alert } from "react-bootstrap";

const StudentList = ({ students }) => {
    // Format date for display
    const formatDate = (dateString) => {
        const options = {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString("vi-VN", options);
    };
    console.log("Danh sách sinh viên từ localStorage:", students);

    return (
        <Card>
            <Card.Header as="h5" className="text-center">
                Danh sách sinh viên đã đăng ký
            </Card.Header>
            <Card.Body>
                {students.length === 0 ? (
                    <Alert variant="info">
                        Chưa có sinh viên nào được đăng ký. Vui lòng đăng ký
                        sinh viên trước.
                    </Alert>
                ) : (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Mã SV</th>
                                    <th>Họ và tên</th>
                                    <th>Lớp</th>
                                    <th>Ngày đăng ký</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student, index) => (
                                    <tr key={student.id}>
                                        <td>{index + 1}</td>
                                        <td>{student.studentId}</td>
                                        <td>{student.name}</td>
                                        <td>{student.className}</td>
                                        <td>
                                            {formatDate(student.registeredDate)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default StudentList;
