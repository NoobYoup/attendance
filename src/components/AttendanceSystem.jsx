import React, { useEffect, useRef, useState } from "react";
import { Card, Alert, Table, Spinner, Toast } from "react-bootstrap";
import * as faceapi from "face-api.js";

const AttendanceSystem = ({ students }) => {
    const videoRef = useRef();
    const canvasRef = useRef();
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [attendanceList, setAttendanceList] = useState([]);
    const [isRecognizing, setIsRecognizing] = useState(false);
    const intervalRef = useRef(null);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    useEffect(() => {
        const loadModels = async () => {
            try {
                const MODEL_URL = "/models";

                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
                ]);

                setIsModelLoading(false);
                startVideo();
            } catch (error) {
                console.error("Error loading models:", error);
                setError(
                    "Không thể tải mô hình nhận diện khuôn mặt. Vui lòng tải lại trang."
                );
            }
        };

        loadModels();
        loadAttendanceData();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = videoRef.current.srcObject.getTracks();
                tracks.forEach((track) => track.stop());
            }

            // Đảm bảo rằng interval được xóa khi component unmount
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    // Tách useEffect cho việc thiết lập interval nhận diện
    useEffect(() => {
        if (
            isVideoReady &&
            !isModelLoading &&
            students &&
            students.length > 0
        ) {
            // Xóa interval cũ nếu có
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }

            // Thiết lập interval mới
            intervalRef.current = setInterval(() => {
                // Chỉ gọi recognizeFace nếu không đang trong quá trình nhận diện
                if (!isRecognizing) {
                    recognizeFace();
                }
            }, 3000);

            return () => {
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                }
            };
        }
    }, [isVideoReady, isModelLoading, students, isRecognizing]);

    const loadAttendanceData = () => {
        try {
            const savedData = localStorage.getItem("attendanceData");
            if (savedData) {
                setAttendanceList(JSON.parse(savedData));
            }
        } catch (error) {
            console.error("Error loading attendance data:", error);
        }
    };

    const saveAttendanceData = (data) => {
        try {
            localStorage.setItem("attendanceData", JSON.stringify(data));
        } catch (error) {
            console.error("Error saving attendance data:", error);
        }
    };

    const startVideo = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (error) {
            console.error("Error starting video:", error);
            setError(
                "Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập camera của trình duyệt."
            );
        }
    };

    const handleVideoPlay = () => {
        setIsVideoReady(true);
    };

    // Hàm kiểm tra sinh viên đã điểm danh trong ngày chưa
    const hasAttendedToday = (studentId) => {
        const today = new Date().toISOString().split("T")[0];
        return attendanceList.some(
            (attendance) =>
                attendance.studentId === studentId && attendance.date === today
        );
    };

    const recognizeFace = async () => {
        if (
            !isVideoReady ||
            isModelLoading ||
            !students ||
            students.length === 0
        )
            return;

        setIsRecognizing(true);
        setError("");

        // Chỉ hiển thị thông báo success trong 3 giây
        if (success) {
            setTimeout(() => setSuccess(""), 3000);
        }

        try {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            if (!video || !canvas) return;

            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;
            canvas.width = videoWidth;
            canvas.height = videoHeight;

            const detections = await faceapi
                .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (detections) {
                const dims = { width: videoWidth, height: videoHeight };
                const resizedDetection = faceapi.resizeResults(
                    detections,
                    dims
                );

                const context = canvas.getContext("2d");
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(video, 0, 0, videoWidth, videoHeight);
                faceapi.draw.drawDetections(canvas, resizedDetection);
                faceapi.draw.drawFaceLandmarks(canvas, resizedDetection);

                let minDistance = 0.6;
                let recognizedStudent = null;

                for (const student of students) {
                    if (student && student.faceDescriptor) {
                        const distance = faceapi.euclideanDistance(
                            new Float32Array(detections.descriptor),
                            new Float32Array(student.faceDescriptor)
                        );
                        if (distance < minDistance) {
                            minDistance = distance;
                            recognizedStudent = student;
                        }
                    }
                }

                if (recognizedStudent) {
                    // Kiểm tra xem sinh viên đã điểm danh trong ngày hôm nay chưa
                    if (hasAttendedToday(recognizedStudent.studentId)) {
                        // Hiển thị toast message thông báo sinh viên đã điểm danh
                        setToastMessage(
                            `Sinh viên ${recognizedStudent.name} (${recognizedStudent.studentId}) đã điểm danh trong ngày hôm nay!`
                        );
                        setShowToast(true);
                    } else {
                        // Nếu chưa điểm danh, thêm vào danh sách điểm danh
                        const now = new Date();
                        const updatedList = [
                            ...attendanceList,
                            {
                                ...recognizedStudent,
                                isPresent: true,
                                attendanceTime: now.toLocaleTimeString(),
                                date: new Date().toISOString().split("T")[0],
                            },
                        ];
                        setAttendanceList(updatedList);
                        saveAttendanceData(updatedList);
                        setSuccess(
                            `Đã điểm danh cho sinh viên: ${recognizedStudent.name} (${recognizedStudent.studentId})`
                        );
                    }
                } else {
                    setError(
                        "Không nhận diện được sinh viên. Vui lòng thử lại hoặc đăng ký sinh viên mới."
                    );
                }
            } else {
                setError("Không tìm thấy khuôn mặt. Vui lòng thử lại.");
            }
        } catch (error) {
            console.error("Error recognizing face:", error);
            setError("Lỗi khi nhận diện khuôn mặt. Vui lòng thử lại.");
        } finally {
            setIsRecognizing(false);
        }
    };

    return (
        <div>
            <Toast
                show={showToast}
                onClose={() => setShowToast(false)}
                delay={3000}
                autohide
                style={{
                    position: "fixed",
                    top: 20,
                    right: 20,
                    minWidth: "300px",
                    zIndex: 9999,
                }}
            >
                <Toast.Header>
                    <strong className="me-auto">Thông báo</strong>
                </Toast.Header>
                <Toast.Body>{toastMessage}</Toast.Body>
            </Toast>

            <Card className="mb-4">
                <Card.Header as="h5" className="text-center">
                    Điểm danh bằng nhận diện khuôn mặt
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    {success && <Alert variant="success">{success}</Alert>}
                    <div className="position-relative mb-3">
                        <video
                            ref={videoRef}
                            className="w-100"
                            autoPlay
                            muted
                            onPlay={handleVideoPlay}
                        />
                        <canvas
                            ref={canvasRef}
                            className="position-absolute top-0 start-0 w-100 h-100"
                        />
                        {isModelLoading && (
                            <div className="text-center mt-3">
                                <Spinner animation="border" />
                                <p>Đang tải mô hình nhận diện...</p>
                            </div>
                        )}
                    </div>
                    <div className="text-center">
                        <p>
                            {isVideoReady && !isModelLoading
                                ? "Đang tự động nhận diện khuôn mặt sau mỗi 3 giây..."
                                : "Đang khởi tạo camera..."}
                        </p>
                    </div>
                </Card.Body>
            </Card>

            <Card>
                <Card.Header as="h5" className="text-center">
                    Danh sách điểm danh
                </Card.Header>
                <Card.Body>
                    {attendanceList.length > 0 ? (
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>Mã sinh viên</th>
                                    <th>Tên sinh viên</th>
                                    <th>Ngày</th>
                                    <th>Thời gian</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceList.map((student, index) => (
                                    <tr key={index}>
                                        <td>{student.studentId}</td>
                                        <td>{student.name}</td>
                                        <td>{student.date}</td>
                                        <td>{student.attendanceTime}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    ) : (
                        <p className="text-center">Chưa có dữ liệu điểm danh</p>
                    )}
                </Card.Body>
            </Card>
        </div>
    );
};

export default AttendanceSystem;
