import { useState, useEffect } from "react";
import { useToast } from "../../contexts/ToastContext";
import ConfirmationModal from "../common/ConfirmationModal";
import {
  sendFeedback,
  updateFeedback,
  deleteFeedback,
} from "../../services/messageService";
import { Message } from "../../types/message";

type Props = {
  message: Message;
  onFeedbackChange?: () => void;
  isMessageHovered?: boolean;
};

const FeedbackButtons = ({ message, onFeedbackChange }: Props) => {
  const { showSuccess, showError } = useToast();
  const feedback = message.feedback;
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [comment, setComment] = useState(feedback?.comment || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<string | null>(null);

  useEffect(() => {
    setComment(feedback?.comment || "");
  }, [feedback]);

  const handleLike = async () => {
    setIsSubmitting(true);
    try {
      if (!feedback) {
        await sendFeedback(message.id, true);
        showSuccess("Feedback submitted");
      } else if (feedback.rating !== "like") {
        await updateFeedback(message.id, true);
        showSuccess("Feedback updated");
      }
      onFeedbackChange?.();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update feedback";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDislike = async () => {
    setIsSubmitting(true);
    try {
      if (!feedback) {
        await sendFeedback(message.id, false);
        showSuccess("Feedback submitted");
      } else if (feedback.rating !== "dislike") {
        await updateFeedback(message.id, false);
        showSuccess("Feedback updated");
      }
      onFeedbackChange?.();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update feedback";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentClick = () => {
    // Open comment modal for editing or adding comment
    setShowCommentInput(true);
  };

  const handleRemoveClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleRemoveConfirm = async () => {
    setShowDeleteConfirm(false);
    setIsSubmitting(true);
    try {
      await deleteFeedback(message.id);
      setComment("");
      setShowCommentInput(false);
      showSuccess("Feedback removed");
      onFeedbackChange?.();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete feedback";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveComment = async () => {
    setIsSubmitting(true);
    try {
      if (feedback) {
        // Update existing feedback with comment
        await updateFeedback(message.id, feedback.rating === "like" ? true : false, comment.trim() || undefined);
        showSuccess("Comment saved");
      } else {
        // Create new feedback with dislike rating and comment
        await sendFeedback(message.id, false, comment.trim() || undefined);
        showSuccess("Comment saved");
      }
      setShowCommentInput(false);
      onFeedbackChange?.();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save comment";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelComment = () => {
    setComment(feedback?.comment || "");
    setShowCommentInput(false);
  };

  const isLiked = feedback?.rating === "like";
  const isDisliked = feedback?.rating === "dislike";

  // Icon colors based on state
  const getThumbsUpColor = () => {
    if (isLiked) return "#ffffff"; // Selected: high-contrast white
    if (hoveredButton === "like") return "#ffffff"; // Hover: bright white
    return "#6b7280"; // Default: muted gray
  };

  const getThumbsDownColor = () => {
    if (isDisliked) return "#ffffff"; // Selected: high-contrast white
    if (hoveredButton === "dislike") return "#ffffff"; // Hover: bright white
    return "#6b7280"; // Default: muted gray
  };

  const getCommentIconColor = () => {
    if (feedback?.comment) return "#ffffff"; // Has comment: white
    if (hoveredButton === "comment") return "#ffffff"; // Hover: bright white
    return "#6b7280"; // Default: muted gray
  };

  return (
    <div
      style={{ 
        display: "inline-flex", 
        alignItems: "center", 
        gap: "4px", 
        position: "relative",
      }}
    >
      {/* Thumbs Up Button */}
      <div style={{ position: "relative" }}>
        <button
          onClick={handleLike}
          disabled={isSubmitting}
          onMouseEnter={() => {
            setHoveredButton("like");
          }}
          onMouseLeave={() => {
            setHoveredButton(null);
          }}
          style={{
            width: "28px",
            height: "28px",
            padding: 0,
            borderRadius: "6px",
            border: "none",
            backgroundColor: "transparent",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background-color 0.15s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          aria-label="Good response"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={isLiked ? "0" : "1.5"}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: getThumbsUpColor(),
              transition: "color 0.15s ease, fill 0.15s ease",
            }}
          >
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
          </svg>
        </button>
      </div>

      {/* Thumbs Down Button */}
      <div style={{ position: "relative" }}>
        <button
          onClick={handleDislike}
          disabled={isSubmitting}
          onMouseEnter={() => {
            setHoveredButton("dislike");
          }}
          onMouseLeave={() => {
            setHoveredButton(null);
          }}
          style={{
            width: "28px",
            height: "28px",
            padding: 0,
            borderRadius: "6px",
            border: "none",
            backgroundColor: "transparent",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background-color 0.15s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          aria-label="Bad response"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={isDisliked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={isDisliked ? "0" : "1.5"}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: getThumbsDownColor(),
              transition: "color 0.15s ease, fill 0.15s ease",
            }}
          >
            <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
          </svg>
        </button>
      </div>

      {/* Comment Icon Button */}
      <div style={{ position: "relative" }}>
        <button
          onClick={handleCommentClick}
          disabled={isSubmitting}
          onMouseEnter={() => {
            setHoveredButton("comment");
            setTooltip("Add comment");
          }}
          onMouseLeave={() => {
            setHoveredButton(null);
            setTooltip(null);
          }}
          style={{
            width: "28px",
            height: "28px",
            padding: 0,
            borderRadius: "6px",
            border: "none",
            backgroundColor: "transparent",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background-color 0.15s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          aria-label="Add comment"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={feedback?.comment ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={feedback?.comment ? "0" : "1.5"}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: getCommentIconColor(),
              transition: "color 0.15s ease, fill 0.15s ease",
            }}
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
        {tooltip === "Add comment" && (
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
            Add comment
          </div>
        )}
      </div>

      {/* Comment section */}
      {showCommentInput && (
        <div
          style={{
            position: "absolute",
            bottom: "100%",
            left: 0,
            marginBottom: "8px",
            padding: "12px",
            backgroundColor: "#0f0f0f",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
            minWidth: "300px",
            maxWidth: "400px",
            zIndex: 10,
          }}
        >
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment (optional)..."
            rows={3}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: "6px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              fontSize: "14px",
              fontFamily: "Inter, sans-serif",
              resize: "vertical",
              marginBottom: "8px",
              backgroundColor: "#1a1a1a",
              color: "#ffffff",
              outline: "none",
            }}
          />
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            <button
              onClick={handleCancelComment}
              disabled={isSubmitting}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                backgroundColor: "transparent",
                color: "#9ca3af",
                cursor: "pointer",
                fontSize: "13px",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveComment}
              disabled={isSubmitting}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#3b82f6",
                color: "white",
                cursor: "pointer",
                fontSize: "13px",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2563eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#3b82f6";
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        title="Remove Feedback"
        message="Are you sure you want to remove this feedback?"
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleRemoveConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};

export default FeedbackButtons;
