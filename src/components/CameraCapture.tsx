"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCcw, Check, AlertCircle, Upload, Image as ImageIcon } from "lucide-react";
import styles from "./CameraCapture.module.css";

interface CameraCaptureProps {
    onCapture: (image: string) => void;
    currentView: string;
}

export default function CameraCapture({ onCapture, currentView }: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCaptured, setIsCaptured] = useState(false);
    const [mode, setMode] = useState<"choice" | "camera" | "upload">("choice");

    const startCamera = async () => {
        try {
            setError(null);
            const s = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },
                audio: false
            });
            setStream(s);
            if (videoRef.current) videoRef.current.srcObject = s;
            setCameraActive(true);
            setMode("camera");
        } catch (err) {
            setError("Camera access denied. Please enable permissions or upload a photo instead.");
            setMode("choice");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setCameraActive(false);
    };

    useEffect(() => {
        return () => stopCamera();
    }, [stream]);

    const captureImage = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg");
        onCapture(dataUrl);
        setIsCaptured(true);
        setTimeout(() => setIsCaptured(false), 2000);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        processImage(file);
    };

    const processImage = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string;
            setMode("upload"); // Switch to upload view to show preview
            onCapture(dataUrl);
            setIsCaptured(true);
            setTimeout(() => setIsCaptured(false), 2000);
        };
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf("image") !== -1) {
                    const blob = items[i].getAsFile();
                    if (blob) processImage(blob);
                }
            }
        };

        window.addEventListener("paste", handlePaste);
        return () => {
            window.removeEventListener("paste", handlePaste);
            stopCamera();
        };
    }, [stream, processImage]);

    return (
        <div className={styles.container}>
            {mode === "choice" && (
                <div className={styles.choiceView}>
                    <div className={styles.choiceHeader}>
                        <h2>Ready for Scan?</h2>
                        <p>Choose your preferred method to provide body photos.</p>
                    </div>
                    <div className={styles.choiceGrid}>
                        <button className={styles.choiceBtn} onClick={startCamera}>
                            <Camera size={32} />
                            <span>Use Camera</span>
                            <small>Real-time AI Guidance</small>
                        </button>
                        <button className={styles.choiceBtn} onClick={() => fileInputRef.current?.click()}>
                            <Upload size={32} />
                            <span>Upload Photo</span>
                            <small>Select from Gallery</small>
                        </button>
                    </div>
                    {error && (
                        <div className={styles.errorBanner}>
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}
                    <p className={styles.privacyNote}>
                        Photos are processed locally in your browser and stored temporarily for measurement calculation.
                    </p>
                </div>
            )}

            {(mode === "camera" || mode === "upload") && (
                <div className={styles.videoWrapper}>
                    {mode === "camera" ? (
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={styles.video}
                        />
                    ) : (
                        <div className={styles.uploadPlaceholder}>
                            <ImageIcon size={64} className="text-muted" />
                            <p>Select a clear front/side photo</p>
                            <button className="btn btn-primary btn-sm" onClick={() => fileInputRef.current?.click()}>
                                Open Gallery
                            </button>
                        </div>
                    )}

                    <div className={styles.overlay}>
                        <div className={styles.topControls}>
                            <div className={styles.viewBadge}>{currentView} view</div>
                            <button className={styles.backBtn} onClick={() => { stopCamera(); setMode("choice"); }}>
                                Change Method
                            </button>
                        </div>

                        {mode === "camera" && (
                            <>
                                <div className={styles.silhouetteGuide}>
                                    {currentView.toLowerCase() === "front" ? (
                                        <svg viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M50 20C45 20 42 24 42 28C42 32 45 36 50 36C55 36 58 32 58 28C58 24 55 20 50 20Z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M35 50C30 50 25 55 25 65V90C25 95 28 100 32 100H35V170C35 180 40 185 45 185H55C60 185 65 180 65 170V100H68C72 100 75 95 75 90V65C75 55 70 50 65 50H35Z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M25 65L15 100M75 65L85 100" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                    ) : (
                                        <svg viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M50 20C46 20 44 24 44 28C44 32 46 36 50 36C54 36 56 32 56 28C56 24 54 20 50 20Z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M45 50C40 50 38 60 38 75V110C38 120 40 185 45 185H55C60 185 62 120 62 110V75C62 60 60 50 55 50H45Z" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M50 50C55 50 65 60 65 90L60 120" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                    )}
                                </div>
                                <div className={styles.instructions}>
                                    <p>Align your body within the guide and stand still</p>
                                </div>
                            </>
                        )}
                    </div>
                    {mode === "camera" && <div className={styles.scannerLine}></div>}
                </div>
            )}

            {mode === "camera" && (
                <div className={styles.controls}>
                    <button
                        className={`${styles.captureBtn} ${isCaptured ? styles.success : ''}`}
                        onClick={captureImage}
                    >
                        {isCaptured ? <Check /> : <Camera />}
                    </button>
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileUpload}
            />
        </div>
    );
}
