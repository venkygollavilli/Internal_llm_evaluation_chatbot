import React from 'react';

const SessionCardSkeleton: React.FC = () => {
  return (
    <>
      <div
        style={{
          padding: '12px 14px',
          margin: '2px 0',
          borderRadius: '8px',
          backgroundColor: 'transparent',
          fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '8px',
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Title skeleton */}
            <div
              className="skeleton-shimmer"
              style={{
                height: '16px',
                width: '70%',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '4px',
                marginBottom: '8px',
              }}
            />
            
            {/* Last message preview skeleton */}
            <div
              className="skeleton-shimmer"
              style={{
                height: '14px',
                width: '90%',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                borderRadius: '4px',
                marginBottom: '6px',
                animationDelay: '0.1s',
              }}
            />
            
            {/* Metadata skeleton */}
            <div
              style={{
                display: 'flex',
                gap: '6px',
                alignItems: 'center',
              }}
            >
              <div
                className="skeleton-shimmer"
                style={{
                  height: '12px',
                  width: '50px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '4px',
                  animationDelay: '0.2s',
                }}
              />
              <div
                className="skeleton-shimmer"
                style={{
                  height: '12px',
                  width: '60px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '4px',
                  animationDelay: '0.3s',
                }}
              />
            </div>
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

export default SessionCardSkeleton;
