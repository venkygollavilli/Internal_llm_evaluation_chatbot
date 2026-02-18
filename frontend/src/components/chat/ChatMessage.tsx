import { useState, useEffect } from "react";
import { Message } from "../../types/message";
import FeedbackButtons from "./FeedbackButtons";
import { useToast } from "../../contexts/ToastContext";
import ReactMarkdown from "react-markdown";

interface Props {
  message: Message;
  onFeedbackSubmitted?: () => void;
}

const ChatMessage = ({ message, onFeedbackSubmitted }: Props) => {
  const isAssistant = message.role === "assistant";
  const [isHovered, setIsHovered] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [showCopyTooltip, setShowCopyTooltip] = useState(false);
  const { showSuccess } = useToast();

  // Fade-in animation on mount
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleCopyCode = (code: string, index: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(index);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessage(true);
      showSuccess("Copied to clipboard");
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch (err) {
      console.error("Failed to copy message:", err);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: "100%",
        padding: "20px 0",
        display: "flex",
        justifyContent: isAssistant ? "flex-start" : "flex-end",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.3s ease, transform 0.3s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isAssistant ? "row" : "row-reverse",
          gap: "12px",
          maxWidth: isMobile ? "90%" : isAssistant ? "60%" : "62%",
          width: "100%",
          padding: "0 24px",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            flexShrink: 0,
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            backgroundColor: isAssistant ? "#3b82f6" : "#6b7280",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "13px",
            fontWeight: "600",
          }}
          aria-hidden="true"
        >
          {isAssistant ? "AI" : "U"}
        </div>

        {/* Message Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Role Label & Timestamp */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "6px",
              justifyContent: isAssistant ? "flex-start" : "flex-end",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                fontWeight: "500",
                color: "#9ca3af",
              }}
            >
              {isAssistant ? "Assistant" : "You"}
            </span>
            <span
              style={{
                fontSize: "11px",
                color: "#6b7280",
              }}
            >
              {formatTime(message.created_at)}
            </span>
          </div>

          {/* Message Bubble - Lighter for Assistant */}
          <div
            style={{
              padding: isAssistant ? "14px 18px" : "14px 16px",
              borderRadius: "18px",
              backgroundColor: isAssistant 
                ? isHovered 
                  ? "rgba(0, 0, 0, 0.25)" 
                  : "rgba(0, 0, 0, 0.15)"
                : "rgba(59, 130, 246, 0.15)",
              border: isAssistant
                ? isHovered
                  ? "1px solid rgba(255, 255, 255, 0.08)"
                  : "1px solid rgba(255, 255, 255, 0.04)"
                : "1px solid rgba(59, 130, 246, 0.25)",
              boxShadow: isAssistant
                ? "none"
                : "0 1px 3px rgba(59, 130, 246, 0.15)",
              transition: "background-color 0.2s ease, border-color 0.2s ease",
            }}
          >
            {/* Message Text */}
            <div
              className="chat-message-content"
              style={{
                lineHeight: "1.6",
                fontSize: "15px",
                color: "#ffffff",
                wordWrap: "break-word",
                overflowWrap: "anywhere",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
              }}
            >
              <ReactMarkdown
                components={{
                  p: ({ children }) => (
                    <p style={{ 
                      margin: "0 0 16px 0", 
                      color: "#ffffff",
                      lineHeight: "1.6",
                      fontSize: "15px",
                    }}>
                      {children}
                    </p>
                  ),
                  h1: ({ children }) => (
                    <h1 style={{
                      fontSize: "24px",
                      fontWeight: "600",
                      marginTop: "24px",
                      marginBottom: "16px",
                      color: "#ffffff",
                      lineHeight: "1.4",
                    }}>
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 style={{
                      fontSize: "20px",
                      fontWeight: "600",
                      marginTop: "24px",
                      marginBottom: "16px",
                      color: "#ffffff",
                      lineHeight: "1.4",
                    }}>
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      marginTop: "24px",
                      marginBottom: "16px",
                      color: "#ffffff",
                      lineHeight: "1.4",
                    }}>
                      {children}
                    </h3>
                  ),
                  ul: ({ children }) => (
                    <ul style={{ 
                      margin: "0 0 16px 0", 
                      paddingLeft: "24px", 
                      color: "#ffffff",
                      lineHeight: "1.6",
                    }}>
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol style={{ 
                      margin: "0 0 16px 0", 
                      paddingLeft: "24px", 
                      color: "#ffffff",
                      lineHeight: "1.6",
                    }}>
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li style={{ 
                      margin: "8px 0", 
                      color: "#ffffff",
                      lineHeight: "1.6",
                    }}>
                      {children}
                    </li>
                  ),
                  code: ({ className, children, ...props }: any) => {
                    const match = /language-(\w+)/.exec(className || "");
                    const isInline = !match;
                    const codeString = String(children).replace(/\n$/, "");
                    const codeIndex = Math.random().toString(36).substr(2, 9);

                    if (!isInline && match) {
                      return (
                        <div style={{ position: "relative", margin: "20px 0" }}>
                          <div
                            style={{
                              backgroundColor: "#0a0a0a",
                              borderRadius: "8px",
                              padding: "12px",
                              overflow: "auto",
                              border: "1px solid rgba(255, 255, 255, 0.08)",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "8px",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "#9ca3af",
                                  textTransform: "uppercase",
                                }}
                              >
                                {match[1]}
                              </span>
                              <button
                                onClick={() => handleCopyCode(codeString, codeIndex)}
                                style={{
                                  padding: "4px 8px",
                                  fontSize: "11px",
                                  backgroundColor: "transparent",
                                  border: "1px solid rgba(255, 255, 255, 0.2)",
                                  borderRadius: "4px",
                                  color: "#9ca3af",
                                  cursor: "pointer",
                                  transition: "all 0.15s ease",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                                  e.currentTarget.style.color = "#ffffff";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = "transparent";
                                  e.currentTarget.style.color = "#9ca3af";
                                }}
                              >
                                {copiedCode === codeIndex ? "Copied!" : "Copy"}
                              </button>
                            </div>
                            <pre
                              style={{
                                margin: 0,
                                fontSize: "13px",
                                fontFamily: "Monaco, 'Courier New', monospace",
                                color: "#ffffff",
                                overflow: "auto",
                              }}
                            >
                              <code {...props} style={{ color: "#ffffff" }}>
                                {codeString}
                              </code>
                            </pre>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <code
                        style={{
                          backgroundColor: "#0a0a0a",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          fontSize: "14px",
                          fontFamily: "Monaco, 'Courier New', monospace",
                          color: "#ffffff",
                        }}
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  blockquote: ({ children }) => (
                    <blockquote
                      style={{
                        borderLeft: "3px solid rgba(255, 255, 255, 0.15)",
                        paddingLeft: "16px",
                        margin: "20px 0",
                        color: "#b4b4b4",
                        lineHeight: "1.85",
                      }}
                    >
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>

            {/* Action Buttons Row (Only for Assistant messages) */}
            {isAssistant && onFeedbackSubmitted && (
              <div 
                style={{ 
                  marginTop: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                {/* Copy Button */}
                <div style={{ position: "relative" }}>
                  <button
                    onClick={handleCopyMessage}
                    onMouseEnter={() => setShowCopyTooltip(true)}
                    onMouseLeave={() => setShowCopyTooltip(false)}
                    style={{
                      width: "28px",
                      height: "28px",
                      padding: 0,
                      borderRadius: "6px",
                      border: "none",
                      backgroundColor: "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.15s ease",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                    aria-label="Copy"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        color: copiedMessage ? "#10b981" : "#6b7280",
                        transition: "color 0.15s ease",
                      }}
                    >
                      {copiedMessage ? (
                        <polyline points="20 6 9 17 4 12"></polyline>
                      ) : (
                        <>
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </>
                      )}
                    </svg>
                  </button>
                  {showCopyTooltip && !copiedMessage && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "100%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        marginBottom: "6px",
                        padding: "6px 10px",
                        backgroundColor: "#0f0f0f",
                        color: "#ffffff",
                        fontSize: "12px",
                        borderRadius: "6px",
                        whiteSpace: "nowrap",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
                        zIndex: 1000,
                        pointerEvents: "none",
                      }}
                    >
                      Copy
                    </div>
                  )}
                </div>

                {/* Feedback Buttons */}
                <FeedbackButtons
                  message={message}
                  onFeedbackChange={onFeedbackSubmitted}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
