import React, { useState, useEffect, useRef } from 'react';
import { Session } from '../../types/session';

interface SessionCardProps {
  session: Session;
  isEditing: boolean;
  editTitle: string;
  isSubmitting: boolean;
  isSelected?: boolean;
  onTitleClick: () => void;
  onEditClick: (session: Session) => void;
  onDeleteClick: (sessionId: number) => void;
  onEditTitleChange: (value: string) => void;
  onSaveEdit: (sessionId: number) => void;
  onCancelEdit: () => void;
}

const SessionCard: React.FC<SessionCardProps> = ({
  session,
  isEditing,
  editTitle,
  isSubmitting,
  isSelected = false,
  onTitleClick,
  onEditClick,
  onDeleteClick,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const truncateText = (text: string, maxLength: number = 60) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative',
        padding: '12px 14px',
        margin: '4px 0',
        borderRadius: '10px',
        backgroundColor: isSelected 
          ? 'rgba(59, 130, 246, 0.12)' 
          : isHovered 
            ? 'rgba(255, 255, 255, 0.04)' 
            : 'transparent',
        border: isSelected 
          ? '1px solid rgba(59, 130, 246, 0.3)' 
          : '1px solid transparent',
        cursor: isEditing ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
      onClick={!isEditing ? onTitleClick : undefined}
    >
      {isEditing ? (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => onEditTitleChange(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') onSaveEdit();
              if (e.key === 'Escape') onCancelEdit();
            }}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '6px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '14px',
              fontFamily: "Inter, sans-serif",
              backgroundColor: '#1a1a1a',
              color: '#ffffff',
            }}
            autoFocus
            disabled={isSubmitting}
            placeholder="Session title..."
            maxLength={255}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSaveEdit();
            }}
            disabled={isSubmitting}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: '#3b82f6',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Save
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancelEdit();
            }}
            disabled={isSubmitting}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: 'transparent',
              color: '#b4b4b4',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '8px',
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Title */}
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: isSelected ? '600' : '500',
                  color: '#ffffff',
                  marginBottom: '6px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {session.title || 'Untitled Session'}
              </div>
              
              {/* Last message preview */}
              {session.last_message && (
                <div
                  style={{
                    fontSize: '12px',
                    color: '#9ca3af',
                    marginBottom: '6px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    lineHeight: '1.4',
                  }}
                >
                  {truncateText(session.last_message.content, 50)}
                </div>
              )}
              
              {/* Meta row */}
              <div
                style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  display: 'flex',
                  gap: '6px',
                  alignItems: 'center',
                }}
              >
                {session.message_count !== undefined && session.message_count > 0 && (
                  <>
                    <span>{session.message_count} {session.message_count === 1 ? 'msg' : 'msgs'}</span>
                    {session.last_message && <span>•</span>}
                  </>
                )}
                {session.last_message && (
                  <span>{formatRelativeTime(session.last_message.created_at)}</span>
                )}
              </div>
            </div>
            
            {/* Menu button - appears on hover */}
            {isHovered && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  fontSize: '16px',
                  lineHeight: '1',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-label="Session menu"
              >
                ⋯
              </button>
            )}
          </div>

          {/* Dropdown menu */}
          {showMenu && (
            <div
              ref={menuRef}
              style={{
                position: 'absolute',
                top: '100%',
                right: '0',
                marginTop: '4px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                zIndex: 100,
                minWidth: '120px',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                  onEditClick(session);
                }}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  textAlign: 'left',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontFamily: "Inter, sans-serif",
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Edit
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                  onDeleteClick(session.id);
                }}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  textAlign: 'left',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#ef4444',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontFamily: "Inter, sans-serif",
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Delete
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SessionCard;
