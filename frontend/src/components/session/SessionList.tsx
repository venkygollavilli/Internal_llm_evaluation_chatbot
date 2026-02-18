import React, { useMemo } from 'react';
import { Session } from '../../types/session';
import SessionCard from './SessionCard';
import SessionCardSkeleton from './SessionCardSkeleton';

interface SessionListProps {
  sessions: Session[];
  editingSessionId: number | null;
  editTitle: string;
  isSubmitting: boolean;
  selectedSessionId?: number | null;
  isLoading?: boolean;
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
  selectedSessionId,
  isLoading = false,
  onSessionClick,
  onEditClick,
  onDeleteClick,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  // Show skeleton loaders while loading
  if (isLoading) {
    return (
      <div>
        {Array.from({ length: 3 }).map((_, index) => (
          <SessionCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  // Group sessions by date
  const groupedSessions = useMemo(() => {
    const groups: { today: Session[]; yesterday: Session[]; older: Session[] } = {
      today: [],
      yesterday: [],
      older: [],
    };

    sessions.forEach((session) => {
      const date = new Date(session.created_at);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);

      if (diffDays === 0) {
        groups.today.push(session);
      } else if (diffDays === 1) {
        groups.yesterday.push(session);
      } else {
        groups.older.push(session);
      }
    });

    return groups;
  }, [sessions]);

  if (sessions.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#b4b4b4',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
        <h3 style={{ margin: '0 0 8px 0', color: '#ffffff' }}>
          No sessions yet
        </h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#b4b4b4' }}>
          Create your first evaluation session to get started!
        </p>
      </div>
    );
  }

  return (
    <div>
      {groupedSessions.today.length > 0 && (
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#71717a',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              padding: '8px 16px 4px',
              marginTop: '8px',
            }}
          >
            Today
          </div>
          {groupedSessions.today.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isEditing={editingSessionId === session.id}
              editTitle={editTitle}
              isSubmitting={isSubmitting}
              isSelected={selectedSessionId === session.id}
              onTitleClick={() => onSessionClick(session.id)}
              onEditClick={() => onEditClick(session)}
              onDeleteClick={() => onDeleteClick(session.id)}
              onEditTitleChange={onEditTitleChange}
              onSaveEdit={() => onSaveEdit(session.id)}
              onCancelEdit={onCancelEdit}
            />
          ))}
        </div>
      )}

      {groupedSessions.yesterday.length > 0 && (
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#71717a',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              padding: '8px 16px 4px',
              marginTop: groupedSessions.today.length > 0 ? '16px' : '8px',
            }}
          >
            Yesterday
          </div>
          {groupedSessions.yesterday.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isEditing={editingSessionId === session.id}
              editTitle={editTitle}
              isSubmitting={isSubmitting}
              isSelected={selectedSessionId === session.id}
              onTitleClick={() => onSessionClick(session.id)}
              onEditClick={() => onEditClick(session)}
              onDeleteClick={() => onDeleteClick(session.id)}
              onEditTitleChange={onEditTitleChange}
              onSaveEdit={() => onSaveEdit(session.id)}
              onCancelEdit={onCancelEdit}
            />
          ))}
        </div>
      )}

      {groupedSessions.older.length > 0 && (
        <div>
          {groupedSessions.today.length === 0 && groupedSessions.yesterday.length === 0 && (
            <div
              style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#71717a',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: '8px 16px 4px',
                marginTop: '8px',
              }}
            >
              Older
            </div>
          )}
          {groupedSessions.older.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isEditing={editingSessionId === session.id}
              editTitle={editTitle}
              isSubmitting={isSubmitting}
              isSelected={selectedSessionId === session.id}
              onTitleClick={() => onSessionClick(session.id)}
              onEditClick={() => onEditClick(session)}
              onDeleteClick={() => onDeleteClick(session.id)}
              onEditTitleChange={onEditTitleChange}
              onSaveEdit={() => onSaveEdit(session.id)}
              onCancelEdit={onCancelEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SessionList;
