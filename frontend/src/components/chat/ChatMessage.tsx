import { Message } from "../../types/message";
import FeedbackButtons from "./FeedbackButtons";
import ReactMarkdown from "react-markdown"; // Required for formatting Groq responses

interface Props {
  message: Message;
  onFeedbackSubmitted?: () => void;
}

const ChatMessage = ({ message, onFeedbackSubmitted }: Props) => {
  // Check if the sender is the AI
  const isAssistant = message.role === "assistant";

  return (
    <div 
      style={{ 
        marginBottom: "24px", 
        padding: "16px", 
        backgroundColor: isAssistant ? "#f8f9fa" : "transparent", 
        borderRadius: "12px",
        border: isAssistant ? "1px solid #e9ecef" : "none",
        fontFamily: "Inter, system-ui, sans-serif"
      }}
    >
      {/* Updated Labels: User and Assistant */}
      <strong 
        style={{ 
          display: "block",
          marginBottom: "8px",
          fontSize: "12px",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          color: isAssistant ? "#666" : "#666" 
        }}
      >
        {isAssistant ? "Assistant" : "User"}
      </strong>

      {/* Markdown Content Area */}
      <div 
        style={{ 
          lineHeight: "1.6", 
          fontSize: "15px", 
          color: "#202124",
          overflowWrap: "anywhere"
        }}
      >
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </div>

      {/* Feedback Section (Only for Assistant messages) */}
      {isAssistant && onFeedbackSubmitted && (
        <div style={{ marginTop: "12px", borderTop: "1px solid #eee", paddingTop: "8px" }}>
          <FeedbackButtons
            message={message}
            onFeedbackChange={onFeedbackSubmitted}
          />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;