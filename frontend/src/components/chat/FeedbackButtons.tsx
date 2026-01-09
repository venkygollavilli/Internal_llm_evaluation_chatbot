import { useState, useEffect } from "react";
import Button from "../common/Button";
import {
  sendFeedback,
  updateFeedback,
  deleteFeedback,
} from "../../services/messageService";

type Props = {
  message: any;
  onFeedbackChange?: () => void; // optional refresh hook
};

const FeedbackButtons = ({ message, onFeedbackChange }: Props) => {
  const feedback = message.feedback;
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [comment, setComment] = useState(feedback?.comment || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync comment state when feedback changes
  useEffect(() => {
    setComment(feedback?.comment || "");
  }, [feedback]);

  const handleLike = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      if (!feedback) {
        // CREATE
        await sendFeedback(message.id, true);
      } else if (feedback.rating !== "like") {
        // UPDATE rating
        await updateFeedback(message.id, true);
      }
      onFeedbackChange?.();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update feedback");
      console.error("Failed to update feedback", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDislike = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      if (!feedback) {
        // CREATE
        await sendFeedback(message.id, false);
      } else if (feedback.rating !== "dislike") {
        // UPDATE rating
        await updateFeedback(message.id, false);
      }
      onFeedbackChange?.();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update feedback");
      console.error("Failed to update feedback", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async () => {
    if (!window.confirm("Are you sure you want to remove this feedback?")) {
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await deleteFeedback(message.id);
      setComment("");
      setShowCommentInput(false);
      onFeedbackChange?.();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete feedback");
      console.error("Failed to delete feedback", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveComment = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      if (feedback) {
        // UPDATE existing feedback with comment
        await updateFeedback(message.id, undefined, comment.trim() || undefined);
      } else {
        // If no feedback exists, create one with comment (default to like)
        await sendFeedback(message.id, true, comment.trim() || undefined);
      }
      setShowCommentInput(false);
      onFeedbackChange?.();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to save comment");
      console.error("Failed to save comment", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelComment = () => {
    setComment(feedback?.comment || "");
    setShowCommentInput(false);
  };

  return (
    <div style={{ marginTop: "8px" }}>
      {error && (
        <div style={{ 
          padding: "8px", 
          marginBottom: "8px", 
          backgroundColor: "#fee", 
          color: "#c33", 
          borderRadius: "4px",
          fontSize: "12px"
        }}>
          {error}
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <Button
          onClick={handleLike}
          disabled={isSubmitting || feedback?.rating === "like"}
          variant={feedback?.rating === "like" ? "primary" : "secondary"}
        >
          👍 {feedback?.rating === "like" && "Liked"}
        </Button>

        <Button
          onClick={handleDislike}
          disabled={isSubmitting || feedback?.rating === "dislike"}
          variant={feedback?.rating === "dislike" ? "danger" : "secondary"}
        >
          👎 {feedback?.rating === "dislike" && "Disliked"}
        </Button>

        {feedback && (
          <>
            <Button
              onClick={() => setShowCommentInput(!showCommentInput)}
              variant="secondary"
            >
              💬 {feedback.comment ? "Edit Comment" : "Add Comment"}
            </Button>
            <Button
              onClick={handleRemove}
              variant="danger"
              disabled={isSubmitting}
            >
              ❌ Remove
            </Button>
          </>
        )}

        {!feedback && (
          <Button
            onClick={() => setShowCommentInput(!showCommentInput)}
            variant="secondary"
          >
            💬 Add Comment
          </Button>
        )}
      </div>

      {/* Show existing comment */}
      {feedback?.comment && !showCommentInput && (
        <div style={{ marginTop: "8px", padding: "8px", backgroundColor: "#f0f0f0", borderRadius: "4px" }}>
          <strong>Your comment:</strong>
          <p style={{ margin: "4px 0 0 0" }}>{feedback.comment}</p>
        </div>
      )}

      {/* Comment input */}
      {showCommentInput && (
        <div style={{ marginTop: "8px", padding: "8px", border: "1px solid #ccc", borderRadius: "4px" }}>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add your comment (optional)..."
            rows={3}
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              fontSize: "14px",
              resize: "vertical",
            }}
          />
          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <Button
              onClick={handleSaveComment}
              disabled={isSubmitting}
              variant="primary"
            >
              {isSubmitting ? "Saving..." : "Save Comment"}
            </Button>
            <Button
              onClick={handleCancelComment}
              disabled={isSubmitting}
              variant="secondary"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackButtons;
