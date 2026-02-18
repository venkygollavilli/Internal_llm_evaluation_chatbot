import { useState, useRef, useEffect } from "react";
import { useToast } from "../../contexts/ToastContext";
import { sanitizeText } from "../../utils/sanitize";

interface Props {
  onSend: (text: string) => Promise<void>;
  isSending?: boolean;
}

const MessageInput = ({ onSend, isSending = false }: Props) => {
  const { showError } = useToast();
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleSend = async () => {
    const trimmedText = text.trim();

    if (!trimmedText) {
      showError("Message cannot be empty");
      return;
    }
    if (trimmedText.length > 10000) {
      showError("Message is too long (max 10000 characters)");
      return;
    }

    const sanitizedText = sanitizeText(trimmedText);
    if (!sanitizedText) {
      showError("Invalid message content");
      return;
    }

    try {
      await onSend(sanitizedText);
      setText("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isSending) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasText = text.trim().length > 0;
  const showHint = isFocused || !hasText;

  return (
    <div
      style={{
        position: "sticky",
        bottom: 0,
        padding: "20px 24px 24px",
        backgroundColor: "#0a0a0a",
        borderTop: "1px solid rgba(255, 255, 255, 0.05)",
        boxShadow: "0 -4px 6px -1px rgba(0, 0, 0, 0.1), 0 -2px 4px -1px rgba(0, 0, 0, 0.06)",
      }}
    >
      <div
        style={{
          maxWidth: "850px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "8px",
            backgroundColor: "#1a1a1a",
            borderRadius: "24px",
            padding: "14px 18px",
            border: isFocused 
              ? "1px solid rgba(59, 130, 246, 0.5)" 
              : "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: isFocused
              ? "0 0 0 3px rgba(59, 130, 246, 0.1), 0 2px 8px rgba(0, 0, 0, 0.15)"
              : "0 2px 8px rgba(0, 0, 0, 0.15)",
            transition: "all 0.2s ease",
          }}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Message..."
            disabled={isSending}
            maxLength={10000}
            rows={1}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              resize: "none",
              fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              fontSize: "15px",
              lineHeight: "1.5",
              color: "#ffffff",
              backgroundColor: "transparent",
              minHeight: "24px",
              maxHeight: "200px",
              overflowY: "auto",
            }}
            aria-label="Message input"
          />
          <button
            onClick={handleSend}
            disabled={isSending || !hasText}
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundColor: hasText && !isSending 
                ? "#3b82f6" 
                : "transparent",
              color: hasText && !isSending ? "#ffffff" : "#6b7280",
              border: "none",
              cursor: isSending || !hasText ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (hasText && !isSending) {
                e.currentTarget.style.backgroundColor = "#2563eb";
              }
            }}
            onMouseLeave={(e) => {
              if (hasText && !isSending) {
                e.currentTarget.style.backgroundColor = "#3b82f6";
              }
            }}
            aria-label="Send message"
          >
            {isSending ? (
              <span style={{ fontSize: "12px" }}>⏳</span>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            )}
          </button>
        </div>
        {showHint && (
          <div
            style={{
              marginTop: "8px",
              textAlign: "center",
              fontSize: "11px",
              color: "#6b7280",
              opacity: showHint ? 1 : 0,
              transition: "opacity 0.2s ease",
            }}
          >
            Press Enter to send • Shift+Enter for new line
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageInput;
