"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Measurement } from "./MeasurementDashboard";
import {
  ChatMessage,
  StyleGuidance,
  getStylingChatResponse
} from "@/services/googleStylistService";
import { getLocalChatResponse } from "@/services/localStylistService";
import styles from "./StylistChat.module.css";

interface StylistChatProps {
  measurements: Measurement[];
  styleGuidance: StyleGuidance;
  useLocalModel?: boolean;
  googleApiKey?: string;
  onClose?: () => void;
}

const QUICK_SUGGESTIONS = [
  "Will this fit me?",
  "Suggest better size",
  "Outfit pairing ideas",
  "Color recommendations",
  "Best fabric choices",
  "Occasion styling"
];

export default function StylistChat({
  measurements,
  styleGuidance,
  useLocalModel = true,
  googleApiKey,
  onClose
}: StylistChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickSuggestions, setShowQuickSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    const greeting: ChatMessage = {
      id: "greeting-" + Date.now(),
      role: "assistant",
      content: `Hey! I'm your personal stylist assistant. Based on your ${styleGuidance.bodyShape.shape} body type and measurements, I can help you with:
      
• Clothing fit and sizing advice
• Color palette recommendations  
• Outfit combinations for any occasion
• Fashion styling tips
• Fabric and material suggestions

What would you like styling advice on?`,
      timestamp: new Date()
    };
    setMessages([greeting]);
  }, []);

  const handleQuickSuggestion = (suggestion: string) => {
    handleSendMessage(suggestion);
    setShowQuickSuggestions(false);
  };

  const handleSendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      content: messageText,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setShowQuickSuggestions(false);

    try {
      let response: string;

      if (useLocalModel) {
        // Use local rule-based system
        response = await getLocalChatResponse(
          messageText,
          measurements,
          messages,
          styleGuidance
        );
      } else if (googleApiKey) {
        // Use Google Gemini API
        response = await getStylingChatResponse(
          messageText,
          measurements,
          messages,
          googleApiKey
        );
      } else {
        response =
          "Please configure an API key or use the local model for styling advice.";
      }

      const assistantMessage: ChatMessage = {
        id: "assistant-" + Date.now(),
        role: "assistant",
        content: response,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error getting chat response:", error);
      const errorMessage: ChatMessage = {
        id: "error-" + Date.now(),
        role: "assistant",
        content:
          "Sorry, I encountered an error. Please try again or use the local styling mode.",
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={styles.container}
    >
      <div className={styles.header}>
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-primary" />
          <h3>Personal Stylist</h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="btn btn-sm btn-ghost"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className={styles.messagesContainer}>
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`${styles.message} ${
                msg.role === "user" ? styles.userMessage : styles.assistantMessage
              }`}
            >
              <div className={styles.messageBubble}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`${styles.message} ${styles.assistantMessage}`}
          >
            <div className={styles.messageBubble}>
              <div className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span>Thinking about styling advice...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {showQuickSuggestions && messages.length <= 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={styles.quickSuggestions}
        >
          <p className={styles.suggestionsLabel}>Quick suggestions:</p>
          <div className={styles.suggestionButtons}>
            {QUICK_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => handleQuickSuggestion(suggestion)}
                className={styles.suggestionBtn}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      <div className={styles.inputContainer}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter" && !isLoading) {
              handleSendMessage();
            }
          }}
          placeholder="Ask about styling, fit, colors..."
          className={styles.input}
          disabled={isLoading}
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !input.trim()}
          className={styles.sendBtn}
        >
          {isLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </div>
    </motion.div>
  );
}
