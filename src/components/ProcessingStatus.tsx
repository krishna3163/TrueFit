"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, Target, Activity, Search } from "lucide-react";
import styles from "./ProcessingStatus.module.css";

const steps = [
    { id: "align", label: "Aligning human silhouette...", icon: <Target size={20} />, color: "#3b82f6" },
    { id: "skeleton", label: "Extracting skeletal landmarks...", icon: <Shield size={20} />, color: "#8b5cf6" },
    { id: "surface", label: "Mapping body surface volume...", icon: <Search size={20} />, color: "#ec4899" },
    { id: "measure", label: "Calculating precise geometry...", icon: <Activity size={20} />, color: "#10b981" },
    { id: "final", label: "Finalizing measurements...", icon: <Zap size={20} />, color: "#f59e0b" }
];

export default function ProcessingStatus() {
    const [currentStep, setCurrentStep] = useState(0);
    const [subProgress, setSubProgress] = useState(0);

    useEffect(() => {
        const stepInterval = setInterval(() => {
            setCurrentStep((prev) => {
                if (prev < steps.length - 1) {
                    setSubProgress(0); // Reset smooth progress for next step
                    return prev + 1;
                }
                return prev;
            });
        }, 3000); // 3 seconds per major step

        const smoothTimer = setInterval(() => {
            setSubProgress((prev) => (prev < 95 ? prev + Math.random() * 2 : prev));
        }, 100);

        return () => {
            clearInterval(stepInterval);
            clearInterval(smoothTimer);
        };
    }, []);

    const totalProgress = ((currentStep / steps.length) * 100) + (subProgress / steps.length);
    const displayProgress = Math.min(Math.round(totalProgress), 100);

    const aiMessages = [
        "Initializing secure on-device neural engine...",
        "Processing localized biometric point clouds...",
        "Executing depth-map voxel analysis...",
        "Refining spatial landmark coordinates...",
        "Encrypting biometric scan results..."
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.spinnerWrapper}>
                    <Activity className={styles.mainSpinner} size={32} />
                    <div className={styles.scanEffect}></div>
                </div>
                <h2>Secure AI Analysis</h2>
                <p className={styles.aiMessage}>{aiMessages[currentStep] || "Processing data..."}</p>
                <div className={styles.percentage}>{displayProgress}%</div>
            </div>

            <div className={styles.stepsList}>
                {steps.map((step, index) => (
                    <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{
                            opacity: index <= currentStep ? 1 : 0.2,
                            x: index === currentStep ? 8 : 0,
                            scale: index === currentStep ? 1.02 : 1
                        }}
                        className={`${styles.step} ${index <= currentStep ? styles.active : ""} ${index < currentStep ? styles.completed : ""}`}
                    >
                        <div className={styles.iconWrapper} style={{ backgroundColor: index <= currentStep ? step.color : "#1e293b" }}>
                            {step.icon}
                        </div>
                        <span className={styles.label}>{step.label}</span>
                        {index === currentStep && (
                            <motion.div
                                className={styles.pulse}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1.5, opacity: 0.3 }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                style={{ backgroundColor: step.color }}
                            />
                        )}
                    </motion.div>
                ))}
            </div>

            <div className={styles.footer}>
                <div className={styles.progressContainer}>
                    <motion.div
                        className={styles.progressBar}
                        initial={{ width: "0%" }}
                        animate={{ width: `${displayProgress}%` }}
                        transition={{ type: "spring", stiffness: 50, damping: 20 }}
                    ></motion.div>
                </div>
                <div className={styles.statusText}>
                    {displayProgress === 100 ? "Identity Verified • Securely Stored" : `Step ${currentStep + 1}/${steps.length}: Running Deep Analysis`}
                </div>
            </div>
        </div>
    );
}
