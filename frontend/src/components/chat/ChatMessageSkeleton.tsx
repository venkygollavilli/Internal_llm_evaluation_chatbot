import React from 'react';

interface ChatMessageSkeletonProps {
  isAssistant?: boolean;
}

const ChatMessageSkeleton: React.FC<ChatMessageSkeletonProps> = ({ isAssistant = false }) => {
  return (
    <>
      <div
        style={{
          width: "100%",
          padding: "32px 0",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          backgroundColor: isAssistant ? "#262626" : "transparent",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "16px",
            maxWidth: "700px",
            margin: "0 auto",
            padding: "0 24px",
            fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          }}
        >
          {/* Avatar Skeleton */}
          <div
            className="skeleton-shimmer"
            style={{
              flexShrink: 0,
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundColor: isAssistant ? "rgba(59, 130, 246, 0.2)" : "rgba(107, 114, 128, 0.2)",
            }}
          />

          {/* Message Content Skeleton */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Role Label Skeleton */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
              }}
            >
              <div
                className="skeleton-shimmer"
                style={{
                  height: "16px",
                  width: "80px",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderRadius: "4px",
                }}
              />
              <div
                className="skeleton-shimmer"
                style={{
                  height: "18px",
                  width: "50px",
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  borderRadius: "4px",
                  animationDelay: "0.1s",
                }}
              />
            </div>

            {/* Message Text Skeleton - Multiple lines */}
            <div style={{ marginBottom: "12px" }}>
              <div
                className="skeleton-shimmer"
                style={{
                  height: "16px",
                  width: "100%",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderRadius: "4px",
                  marginBottom: "8px",
                }}
              />
              <div
                className="skeleton-shimmer"
                style={{
                  height: "16px",
                  width: "85%",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderRadius: "4px",
                  marginBottom: "8px",
                  animationDelay: "0.1s",
                }}
              />
              <div
                className="skeleton-shimmer"
                style={{
                  height: "16px",
                  width: "90%",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  borderRadius: "4px",
                  marginBottom: "8px",
                  animationDelay: "0.2s",
                }}
              />
              {isAssistant && (
                <div
                  className="skeleton-shimmer"
                  style={{
                    height: "16px",
                    width: "70%",
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    borderRadius: "4px",
                    animationDelay: "0.3s",
                  }}
                />
              )}
            </div>

            {/* Timestamp Skeleton */}
            <div
              className="skeleton-shimmer"
              style={{
                height: "12px",
                width: "60px",
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                borderRadius: "4px",
                marginBottom: "8px",
                animationDelay: "0.4s",
              }}
            />

            {/* Feedback Buttons Skeleton (Only for Assistant) */}
            {isAssistant && (
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "12px",
                }}
              >
                <div
                  className="skeleton-shimmer"
                  style={{
                    height: "28px",
                    width: "80px",
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                    borderRadius: "6px",
                    animationDelay: "0.5s",
                  }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{
                    height: "28px",
                    width: "80px",
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                    borderRadius: "6px",
                    animationDelay: "0.6s",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <style>
        {`
          .skeleton-shimmer {
            position: relative;
            overflow: hidden;
          }
          
          .skeleton-shimmer::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
            background: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0) 0%,
              rgba(255, 255, 255, 0.15) 50%,
              rgba(255, 255, 255, 0) 100%
            );
            animation: shimmer 1.8s ease-in-out infinite;
          }
          
          @keyframes shimmer {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100%);
            }
          }
        `}
      </style>
    </>
  );
};

export default ChatMessageSkeleton;
