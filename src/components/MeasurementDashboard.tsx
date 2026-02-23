"use client";

import { useState, useRef, useEffect } from "react";
import {
    Ruler,
    ChevronRight,
    ArrowLeft,
    Download,
    Share2,
    CheckCircle2,
    AlertCircle,
    Info,
    Shirt,
    Sparkles,
    Wind,
    Layers,
    Move3d,
    Loader2
} from "lucide-react";
import styles from "./Dashboard.module.css";
import { motion, AnimatePresence } from "framer-motion";
import AvatarView from "./AvatarView";
import StylistPanel from "./StylistPanel";
import StylistChat from "./StylistChat";
import { exportToPDF, shareProfile } from "@/utils/shareAndExport";
import { generateLocalStyleGuidance } from "@/services/localStylistService";
import { StyleGuidance } from "@/services/googleStylistService";

export type Measurement = {
    label: string;
    value: string;
    unit: string;
    icon: React.ReactNode;
};

const brands = [
    { name: "Nike", sizes: ["M", "L", "XL"] },
    { name: "Zara", sizes: ["L", "XL"] },
    { name: "Levi's", sizes: ["32x34", "33x34"] },
    { name: "H&M", sizes: ["M", "L"] }
];

const mockClothing = [
    { id: "c1", name: "Premium Slim Tee", category: "Tops", color: "#3b82f6", stretch: 0.8, confidence: 94 },
    { id: "c2", name: "Urban Oxford Shirt", category: "Shirts", color: "#64748b", stretch: 0.2, confidence: 88 },
    { id: "c3", name: "Performance Blazer", category: "Outwear", color: "#1e293b", stretch: 0.1, confidence: 82 }
];

export default function MeasurementDashboard({ data, gender = "Male" }: { data: Measurement[], gender?: "Male" | "Female" | "Other" }) {
    const [fit, setFit] = useState<"Slim" | "Regular" | "Relaxed">("Regular");
    const [activeTab, setActiveTab] = useState<"measurements" | "try-on" | "stylist" | "chat">("measurements");
    const [selectedClothing, setSelectedClothing] = useState(mockClothing[0]);
    const [avatarStyle, setAvatarStyle] = useState<"mannequin" | "minimal" | "stylized">("minimal");
    const [styleGuidance, setStyleGuidance] = useState<StyleGuidance | null>(null);
    const [isLoadingStylist, setIsLoadingStylist] = useState(false);
    const [useLocalModel] = useState(true); // Change to false if using Google API
    const [googleApiKey] = useState<string | undefined>(undefined); // Add your API key here
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize stylist guidance on mount
    useEffect(() => {
        setIsLoadingStylist(true);
        try {
            const guidance = generateLocalStyleGuidance(data, gender);
            setStyleGuidance(guidance);
        } catch (error) {
            console.error("Error generating style guidance:", error);
        } finally {
            setIsLoadingStylist(false);
        }
    }, [data, gender]);

    const getRecommendation = (brand: string) => {
        const item = brands.find(b => b.name === brand);
        if (!item) return "N/A";
        const idx = fit === "Slim" ? 1 : fit === "Regular" ? 0 : 0;
        return item.sizes[idx] || item.sizes[0];
    };

    const handleShare = async () => {
        try {
            await shareProfile(data, gender);
        } catch (error) {
            console.error("Error sharing:", error);
            alert("Failed to share profile");
        }
    };

    const handleExportPDF = async () => {
        if (!containerRef.current) return;
        try {
            const element = containerRef.current.querySelector(".exportable-content") as HTMLElement;
            if (element) {
                await exportToPDF(element, `measurements_${Date.now()}.pdf`);
            }
        } catch (error) {
            console.error("Error exporting PDF:", error);
            alert("Failed to export PDF");
        }
    };

    return (
        <div className={styles.container} ref={containerRef}>
            <header className={styles.header}>
                <div>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="badge badge-primary mb-2"
                    >
                        Analysis Complete
                    </motion.div>
                    <h1>Your Digital Profile</h1>
                    <p>Accurate 3D body metrics and AI-powered styling recommendations.</p>
                </div>
                <div className={styles.headerActions}>
                    <button 
                        onClick={handleShare}
                        className="btn btn-outline"
                        title="Share your profile"
                    >
                        <Share2 size={18} /> Share
                    </button>
                    <button 
                        onClick={handleExportPDF}
                        className="btn btn-primary"
                        title="Export profile as PDF"
                    >
                        <Download size={18} /> Export PDF
                    </button>
                </div>
            </header>

            <div className={styles.tabs}>
                <button
                    className={`${styles.tab} ${activeTab === "measurements" ? styles.active : ""}`}
                    onClick={() => setActiveTab("measurements")}
                >
                    Body Analysis
                </button>
                <button
                    className={`${styles.tab} ${activeTab === "try-on" ? styles.active : ""}`}
                    onClick={() => setActiveTab("try-on")}
                >
                    Virtual Try-On
                </button>
                <button
                    className={`${styles.tab} ${activeTab === "stylist" ? styles.active : ""}`}
                    onClick={() => setActiveTab("stylist")}
                >
                    ✨ Stylist
                </button>
                <button
                    className={`${styles.tab} ${activeTab === "chat" ? styles.active : ""}`}
                    onClick={() => setActiveTab("chat")}
                >
                    💬 Chat with Stylist
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === "measurements" ? (
                    <motion.div
                        key="metrics"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`${styles.content} exportable-content`}
                    >
                        <div className={styles.metricsGrid}>
                            {data.map((m, i) => (
                                <motion.div
                                    key={m.label}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="card glass"
                                >
                                    <div className={styles.cardHeader}>
                                        {m.icon}
                                        <span>{m.label}</span>
                                    </div>
                                    <div className={styles.cardValue}>
                                        <span className={styles.number}>{m.value}</span>
                                        <span className={styles.unit}>{m.unit}</span>
                                    </div>
                                    <div className={styles.progress}>
                                        <div
                                            className={styles.progressBar}
                                            style={{ width: `${(parseFloat(m.value) / 120) * 100}%` }}
                                        />
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <aside className={styles.sidePanel}>
                            <div className="card glass">
                                <h3>Smart Recommendation</h3>
                                <div className={styles.fitSelector}>
                                    <span>Fit Preference</span>
                                    <div className={styles.fitOptions}>
                                        {(["Slim", "Regular", "Relaxed"] as const).map(f => (
                                            <button
                                                key={f}
                                                onClick={() => setFit(f)}
                                                className={`${styles.fitBtn} ${fit === f ? styles.active : ""}`}
                                            >
                                                {f}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className={styles.brandList}>
                                    {brands.map(b => (
                                        <div key={b.name} className={styles.brandRow}>
                                            <span className={styles.brandName}>{b.name}</span>
                                            <div className={styles.sizeTags}>
                                                <span className={styles.tag}>{getRecommendation(b.name)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="card glass border-primary/20">
                                <div className="flex items-center gap-2 mb-2 text-primary">
                                    <AlertCircle size={18} />
                                    <span className="font-bold">Privacy Note</span>
                                </div>
                                <p className={styles.muted}>Your raw images have been deleted. Only the mathematical body model remains.</p>
                            </div>
                        </aside>
                    </motion.div>
                ) : activeTab === "try-on" ? (
                    <motion.div
                        key="tryon"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={styles.tryOnView}
                    >
                        <div className={styles.avatarWorkspace}>
                            <div className={styles.avatarHeader}>
                                <div className="flex gap-2">
                                    {(["minimal", "mannequin", "stylized"] as const).map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setAvatarStyle(s)}
                                            className={`btn btn-sm ${avatarStyle === s ? "btn-primary" : "btn-outline"}`}
                                        >
                                            {s.charAt(0).toUpperCase() + s.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <AvatarView
                                measurements={data}
                                gender={gender}
                                style={avatarStyle}
                                clothingImage={selectedClothing.id}
                                fitPreference={fit}
                            />
                            <div className="absolute bottom-4 right-4 flex gap-2">
                                <div className="glass p-2 rounded-lg flex items-center gap-2">
                                    <Move3d size={16} /> <span className="text-xs">Drag to Rotate</span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.configPanel}>
                            <div className="card glass">
                                <div className="flex items-center gap-2 mb-4">
                                    <Shirt className="text-primary" />
                                    <h3>Virtual Wardrobe</h3>
                                </div>
                                <div className="flex flex-col gap-3">
                                    {mockClothing.map(item => (
                                        <div
                                            key={item.id}
                                            onClick={() => setSelectedClothing(item)}
                                            className={`${styles.clothingItem} ${selectedClothing.id === item.id ? styles.active : ""}`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold">{item.name}</span>
                                                <span className="text-xs text-muted">{item.category}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="flex gap-1">
                                                    {[1, 2, 3, 4, 5].map(i => (
                                                        <div key={i} className={`w-3 h-1 rounded-full ${i <= 3 ? "bg-primary" : "bg-border"}`} />
                                                    ))}
                                                </div>
                                                <span className="text-[10px] uppercase tracking-wider text-muted">Fabric Behavior: {item.stretch > 0.5 ? "Stretch" : "Static"}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="card glass border-primary/30">
                                <div className="flex items-center gap-2 mb-4">
                                    <Sparkles className="text-primary" />
                                    <h3>Confidence Score</h3>
                                </div>
                                <div className={styles.fitScore}>
                                    <div className={styles.scoreCircle} style={{ borderColor: selectedClothing.confidence > 90 ? "#10b981" : "#0ea5e9" }}>
                                        {selectedClothing.confidence}%
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold">Excellent Fit</h4>
                                        <p className="text-xs text-muted">Based on your chest/shoulder ratio, this size will fit you perfectly.</p>
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-col gap-2">
                                    <div className="flex justify-between text-xs">
                                        <span>Chest Fit</span>
                                        <span className="text-green-500">Perfect</span>
                                    </div>
                                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 w-[95%]" />
                                    </div>
                                    <div className="flex justify-between text-xs mt-2">
                                        <span>Sleeve Length</span>
                                        <span className="text-yellow-500">Slightly Long</span>
                                    </div>
                                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                                        <div className="h-full bg-yellow-500 w-[85%]" />
                                    </div>
                                </div>
                            </div>

                            <button className="btn btn-primary w-full py-4 text-lg">
                                Add to Cart
                            </button>
                        </div>
                    </motion.div>
                ) : activeTab === "stylist" ? (
                    <motion.div
                        key="stylist"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={styles.contentFullWidth}
                    >
                        {isLoadingStylist ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 size={32} className="animate-spin text-primary" />
                                <span className="ml-3">Generating your personalized style guide...</span>
                            </div>
                        ) : styleGuidance ? (
                            <StylistPanel 
                                guidance={styleGuidance}
                                onOpenChat={() => setActiveTab("chat")}
                            />
                        ) : (
                            <div className="text-center py-20">
                                <p>Unable to generate styling recommendations. Please try again.</p>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        key="chat"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={styles.contentFullWidth}
                    >
                        {isLoadingStylist ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 size={32} className="animate-spin text-primary" />
                                <span className="ml-3">Initializing your personal stylist...</span>
                            </div>
                        ) : styleGuidance ? (
                            <StylistChat 
                                measurements={data}
                                styleGuidance={styleGuidance}
                                useLocalModel={useLocalModel}
                                googleApiKey={googleApiKey}
                                onClose={() => setActiveTab("measurements")}
                            />
                        ) : (
                            <div className="text-center py-20">
                                <p>Unable to initialize the stylist. Please try again.</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
