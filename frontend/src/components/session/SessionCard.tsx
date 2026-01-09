// frontend/src/components/session/SessionCard.tsx
import React from 'react';
import { Session } from '../../types/session';
import Button from '../common/Button';

interface SessionCardProps {
  session: Session;
  isEditing: boolean;
  editTitle: string;
  isSubmitting: boolean;
  onTitleClick: () => void;
  onEditClick: () => void;
  onDeleteClick: () => void;
  onEditTitleChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

const SessionCard: React.FC<SessionCardProps> = ({
  session,
  isEditing,
  editTitle,
  isSubmitting,
  onTitleClick,
  onEditClick,
  onDeleteClick,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      style={{
        padding: '20px',
        margin: '12px 0',
        border: '2px solid #e0e0e0',
        borderRadius: '12px',
        backgroundColor: isEditing ? '#f5f5f5' : '#ffffff',
        boxShadow: isEditing 
          ? '0 4px 12px rgba(0,0,0,0.15)' 
          : '0 2px 8px rgba(0,0,0,0.08)',
        transition: 'all 0.3s ease',
        cursor: isEditing ? 'default' : 'pointer',
      }}
      onMouseEnter={(e) => {
        if (!isEditing) {
          e.currentTarget.style.borderColor = '#007bff';
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,123,255,0.2)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isEditing) {
          e.currentTarget.style.borderColor = '#e0e0e0';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      {isEditing ? (
        // Edit Mode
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
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '14px',
            }}
            autoFocus
            disabled={isSubmitting}
            placeholder="Enter session title..."
          />
          <Button
            onClick={onSaveEdit}
            disabled={isSubmitting}
            variant="primary"
            style={{ padding: '8px 16px' }}
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
          <Button
            onClick={onCancelEdit}
            disabled={isSubmitting}
            variant="secondary"
            style={{ padding: '8px 16px' }}
          >
            Cancel
          </Button>
        </div>
      ) : (
        // View Mode
        <>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '8px',
            }}
          >
            <div style={{ flex: 1, cursor: 'pointer' }} onClick={onTitleClick}>
              <h3
                style={{
                  margin: '0 0 8px 0',
                  color: '#1a1a1a',
                  fontSize: '20px',
                  fontWeight: '700',
                  letterSpacing: '-0.3px',
                }}
              >
                {session.title || 'Untitled Session'}
              </h3>
              <div 
                style={{ 
                  fontSize: '13px', 
                  color: '#666', 
                  marginTop: '6px',
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'center',
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: '#f0f7ff',
                  borderRadius: '4px',
                  color: '#0066cc'
                }}>
                  <span style={{ fontSize: '14px' }}>💬</span>
                  <strong>{session.message_count ?? 0}</strong> message{(session.message_count ?? 0) !== 1 ? 's' : ''}
                </span>
                {session.created_at && (
                  <span style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '4px',
                    padding: '4px 8px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '4px'
                  }}>
                    <span style={{ fontSize: '14px' }}>📅</span>
                    {formatDate(session.created_at)}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditClick();
                }}
                disabled={isSubmitting}
                variant="secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                ✏️ Edit
              </Button>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteClick();
                }}
                disabled={isSubmitting}
                variant="danger"
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                🗑️ Delete
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SessionCard;
