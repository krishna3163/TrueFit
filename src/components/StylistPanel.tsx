"use client";

import { motion } from "framer-motion";
import { Palette, TrendingUp, AlertCircle, Check } from "lucide-react";
import { StyleGuidance } from "@/services/googleStylistService";
import styles from "./StylistPanel.module.css";

interface StylistPanelProps {
  guidance: StyleGuidance;
  onOpenChat?: () => void;
}

export default function StylistPanel({
  guidance,
  onOpenChat
}: StylistPanelProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={styles.container}
    >
      {/* Color Palette */}
      <motion.div variants={itemVariants} className="card glass">
        <div className={styles.cardHeader}>
          <Palette size={20} className="text-primary" />
          <h3>Your Color Palette</h3>
        </div>

        <div className={styles.undertoneTag}>
          <span className={styles.undertoneLabel}>Undertone:</span>
          <span
            className={styles.undertoneValue}
            style={{
              background:
                guidance.colorPalette.undertone === "warm"
                  ? "linear-gradient(135deg, #ff6b35, #f7931e)"
                  : guidance.colorPalette.undertone === "cool"
                    ? "linear-gradient(135deg, #667eea, #764ba2)"
                    : "linear-gradient(135deg, #95a5a6, #7f8c8d)"
            }}
          >
            {guidance.colorPalette.undertone.charAt(0).toUpperCase() +
              guidance.colorPalette.undertone.slice(1)}
          </span>
        </div>

        <div className={styles.colorSection}>
          <h4>Primary Colors</h4>
          <div className={styles.colorGrid}>
            {guidance.colorPalette.primary.map((color) => (
              <div key={color} className={styles.colorItem}>
                <div
                  className={styles.colorSwatch}
                  title={color}
                  style={{ backgroundColor: getColorHex(color) }}
                />
                <span className={styles.colorName}>{color}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.colorSection}>
          <h4>Secondary Colors</h4>
          <div className={styles.colorGrid}>
            {guidance.colorPalette.secondary.map((color) => (
              <div key={color} className={styles.colorItem}>
                <div
                  className={styles.colorSwatch}
                  title={color}
                  style={{ backgroundColor: getColorHex(color) }}
                />
                <span className={styles.colorName}>{color}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.colorSection}>
          <h4>Neutrals</h4>
          <div className={styles.colorGrid}>
            {guidance.colorPalette.neutrals.map((color) => (
              <div key={color} className={styles.colorItem}>
                <div
                  className={styles.colorSwatch}
                  title={color}
                  style={{ backgroundColor: getColorHex(color) }}
                />
                <span className={styles.colorName}>{color}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Body Shape Analysis */}
      <motion.div variants={itemVariants} className="card glass">
        <div className={styles.cardHeader}>
          <TrendingUp size={20} className="text-primary" />
          <h3>Body Shape: {guidance.bodyShape.shape}</h3>
        </div>

        <div className={styles.characteristics}>
          <h4>Your Characteristics</h4>
          <ul className={styles.list}>
            {guidance.bodyShape.characteristics.map((char) => (
              <li key={char} className={styles.listItem}>
                <span className={styles.checkmark}>•</span>
                {char}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.recommendations}>
          <h4>Key Recommendations</h4>
          <ul className={styles.list}>
            {guidance.bodyShape.recommendations.map((rec) => (
              <li key={rec} className={styles.listItem}>
                <Check size={16} className={styles.checkIcon} />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Style Recommendations */}
      <motion.div variants={itemVariants} className="card glass">
        <div className={styles.cardHeader}>
          <span>👗</span>
          <h3>Clothing Recommendations</h3>
        </div>

        {guidance.recommendations.map((rec) => (
          <div key={rec.category} className={styles.categorySection}>
            <div className={styles.categoryHeader}>
              <h4>{rec.category}</h4>
              <span
                className={styles.confidenceBadge}
                style={{
                  background: `rgba(14, 165, 233, ${0.1 + rec.confidence * 0.2})`
                }}
              >
                {Math.round(rec.confidence * 100)}%
              </span>
            </div>
            <p className={styles.reasoning}>{rec.reasoning}</p>
            <div className={styles.itemsList}>
              {rec.items.map((item) => (
                <span key={item} className={styles.itemTag}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Avoid vs Try */}
      <motion.div variants={itemVariants} className="card glass">
        <div className={styles.cardHeader}>
          <AlertCircle size={20} className="text-orange-500" />
          <h3>Style Guidance</h3>
        </div>

        <div className={styles.avoidVsTry}>
          <div className={styles.avoidSection}>
            <h4 className={styles.avoidTitle}>❌ Avoid</h4>
            <ul className={styles.list}>
              {guidance.avoidVsTry.avoid.map((item) => (
                <li key={item} className={styles.avoidItem}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.trySection}>
            <h4 className={styles.tryTitle}>✓ Try</h4>
            <ul className={styles.list}>
              {guidance.avoidVsTry.try.map((item) => (
                <li key={item} className={styles.tryItem}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Occasion Suggestions */}
      <motion.div variants={itemVariants} className="card glass">
        <div className={styles.cardHeader}>
          <span>🎯</span>
          <h3>Occasion Styling</h3>
        </div>

        <div className={styles.occasionGrid}>
          {Object.entries(guidance.occasionSuggestions).map(
            ([occasion, suggestions]) => (
              <div key={occasion} className={styles.occasionCard}>
                <h4 className={styles.occasionTitle}>
                  {occasion.charAt(0).toUpperCase() + occasion.slice(1)}
                </h4>
                <ul className={styles.occasionList}>
                  {suggestions.slice(0, 2).map((suggestion) => (
                    <li key={suggestion}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>
      </motion.div>

      {/* CTA Button */}
      {onOpenChat && (
        <motion.button
          variants={itemVariants}
          onClick={onOpenChat}
          className="btn btn-primary w-full py-3 text-lg"
        >
          💬 Open Stylist Chat
        </motion.button>
      )}
    </motion.div>
  );
}

/**
 * Map color names to hex values
 */
function getColorHex(colorName: string): string {
  const colorMap: Record<string, string> = {
    // Warm colors
    Coral: "#FF7F50",
    Terracotta: "#E2725B",
    "Warm Gold": "#FFD700",
    "Burnt Orange": "#CC5500",
    "Warm Red": "#DC143C",
    Mustard: "#FFDB58",
    "Warm Brown": "#8B4513",
    Copper: "#B87333",
    Peach: "#FFCCCB",
    Rust: "#B7410E",
    "Warm Beige": "#F5E6D3",
    "Warm Gray": "#A8A9AD",
    Camel: "#C3B091",
    "Warm Taupe": "#B38E8C",

    // Cool colors
    Navy: "#000080",
    "Cool Blue": "#0066CC",
    "Jewel Tones": "#9932CC",
    "Cool Purple": "#663399",
    "Cool Pink": "#FF1493",
    "Ice Blue": "#B0E0E6",
    Plum: "#DDA0DD",
    Teal: "#008080",
    Lavender: "#E6E6FA",
    Silver: "#C0C0C0",
    "Cool Beige": "#E0D5CC",
    "Cool Gray": "#A9A9A9",
    Charcoal: "#36454F",
    "Cool Taupe": "#B38E8C",

    // Neutral colors
    Black: "#000000",
    White: "#FFFFFF",
    "True Red": "#FF0000",
    "True Blue": "#0000FF",
    Purple: "#800080",
    Gray: "#808080",
    Brown: "#A52A2A",
    Olive: "#808000",
    Burgundy: "#800020",
    Cream: "#FFFDD0",
    Stone: "#928E85"
  };

  return colorMap[colorName] || "#999999";
}
