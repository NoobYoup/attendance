// components/FaceCapture.jsx
import React, { useEffect, useRef, useState } from "react";
import { Button, Card, Spinner } from "react-bootstrap";
import * as faceapi from "face-api.js";

const FaceCapture = ({ onCapture }) => {
    const videoRef = useRef();
    const canvasRef = useRef();
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [error, setError] = useState("");

    // Load face-api models
    // Load face-api models
    useEffect(() => {
        const loadModels = async () => {
            try {
                const MODEL_URL = "/models";

                // Make sure models directory with the face-api models exists in your public folder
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

        // Cleanup function
        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = videoRef.current.srcObject.getTracks();
                tracks.forEach((track) => track.stop());
            }
        };
    }, []);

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

    // components/FaceCapture.jsx - Phần hàm captureImage đã được sửa
    const captureImage = async () => {
        if (!isVideoReady || isModelLoading) return;

        try {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            if (!video || !canvas) return;

            // Set canvas dimensions to match video
            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;
            canvas.width = videoWidth;
            canvas.height = videoHeight;

            // Draw the current video frame to the canvas
            const context = canvas.getContext("2d");
            context.drawImage(video, 0, 0, videoWidth, videoHeight);

            // Detect face and compute descriptor
            const detections = await faceapi
                .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (detections) {
                // Sửa lỗi dims - thay đổi dòng này
                const dims = { width: videoWidth, height: videoHeight };
                const resizedDetection = faceapi.resizeResults(
                    detections,
                    dims
                );

                // Draw face detection results on canvas
                faceapi.draw.drawDetections(canvas, resizedDetection);
                faceapi.draw.drawFaceLandmarks(canvas, resizedDetection);

                // Chuyển đổi descriptor thành mảng JavaScript thông thường
                const descriptorArray = Array.from(detections.descriptor);

                // Pass the face descriptor to the parent component
                onCapture(descriptorArray);
            } else {
                setError("Không tìm thấy khuôn mặt. Vui lòng thử lại.");
            }
        } catch (error) {
            console.error("Error capturing face:", error);
            setError("Lỗi khi chụp ảnh khuôn mặt. Vui lòng thử lại.");
        }
    };

    return (
        <Card className="mb-3">
            <Card.Body>
                <h5 className="text-center mb-3">Chụp ảnh khuôn mặt</h5>

                {error && <div className="alert alert-danger">{error}</div>}

                {isModelLoading ? (
                    <div className="text-center">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Đang tải...</span>
                        </Spinner>
                        <p>Đang tải mô hình nhận diện khuôn mặt...</p>
                    </div>
                ) : (
                    <>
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
                        </div>

                        <div className="d-grid">
                            <Button
                                variant="success"
                                onClick={captureImage}
                                disabled={!isVideoReady}
                            >
                                Chụp ảnh
                            </Button>
                        </div>
                    </>
                )}
            </Card.Body>
        </Card>
    );
};

export default FaceCapture;
