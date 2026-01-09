// frontend/src/components/session/SessionList.tsx
import React from 'react';
import { Session } from '../../types/session';
import SessionCard from './SessionCard';

interface SessionListProps {
  sessions: Session[];
  editingSessionId: number | null;
  editTitle: string;
  isSubmitting: boolean;
  onSessionClick: (sessionId: number) => void;
  onEditClick: (session: Session) => void;
  onDeleteClick: (sessionId: number) => void;
  onEditTitleChange: (value: string) => void;
  onSaveEdit: (sessionId: number) => void;
  onCancelEdit: () => void;
}

const SessionList: React.FC<SessionListProps> = ({
  sessions,
  editingSessionId,
  editTitle,
  isSubmitting,
  onSessionClick,
  onEditClick,
  onDeleteClick,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  if (sessions.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#666',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>
          No sessions yet
        </h3>
        <p style={{ margin: 0, fontSize: '14px' }}>
          Create your first evaluation session to get started!
        </p>
      </div>
    );
  }

  return (
    <div>
      {sessions.map((session) => (
        <SessionCard
          key={session.id}
          session={session}
          isEditing={editingSessionId === session.id}
          editTitle={editTitle}
          isSubmitting={isSubmitting}
          onTitleClick={() => onSessionClick(session.id)}
          onEditClick={() => onEditClick(session)}
          onDeleteClick={() => onDeleteClick(session.id)}
          onEditTitleChange={onEditTitleChange}
          onSaveEdit={() => onSaveEdit(session.id)}
          onCancelEdit={onCancelEdit}
        />
      ))}
    </div>
  );
};

export default SessionList;
