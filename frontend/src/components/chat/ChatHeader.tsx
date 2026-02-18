import { useState, useRef, useEffect } from 'react';
import { Session } from '../../types/session';
import { LLMModel } from '../../types/model';

interface ChatHeaderProps {
  session: Session | null;
  model: LLMModel | null;
  onTitleChange?: (title: string) => Promise<void>;
  onSettingsClick?: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  session, 
  model, 
  onTitleChange,
  onSettingsClick 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (session) {
      setEditTitle(session.title || '');
    }
  }, [session]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    if (!session || !onTitleChange) return;
    
    const trimmed = editTitle.trim();
    if (trimmed === (session.title || '')) {
      setIsEditing(false);
      return;
    }

    if (trimmed.length > 255) {
      alert('Title must be less than 255 characters');
      return;
    }

    setIsSaving(true);
    try {
      await onTitleChange(trimmed || '');
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update title:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (session) {
      setEditTitle(session.title || '');
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (!session) return null;

  return (
    <div
      style={{
        padding: '12px 24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        backgroundColor: '#0f0f0f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            disabled={isSaving}
            maxLength={255}
            style={{
              flex: 1,
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              backgroundColor: '#1a1a1a',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: '600',
              fontFamily: "Inter, sans-serif",
              outline: 'none',
            }}
          />
        ) : (
          <h2
            onClick={() => setIsEditing(true)}
            style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '600',
              color: '#ffffff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '4px',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            title="Click to edit"
          >
            {session.title || 'Untitled Session'}
          </h2>
        )}
        
        {model && (
          <div
            style={{
              padding: '4px 10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(59, 130, 246, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              fontSize: '12px',
              fontWeight: '500',
              color: '#60a5fa',
              whiteSpace: 'nowrap',
            }}
          >
            {model.name}
          </div>
        )}
      </div>

      {onSettingsClick && (
        <button
          onClick={onSettingsClick}
          style={{
            padding: '8px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#9ca3af',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#9ca3af';
          }}
          aria-label="Settings"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"></path>
          </svg>
        </button>
      )}
    </div>
  );
};

export default ChatHeader;
