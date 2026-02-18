// frontend/src/pages/DashboardPage.tsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useModels } from "../hooks/useModels";
import { getSessions, updateSession, deleteSession } from "../services/sessionService";
import { Session } from "../types/session";
import ConfigurationModal from "../components/session/ConfigurationModal";
import SessionSearch from "../components/session/SessionSearch";
import ProfileDropdown from "../components/common/ProfileDropdown";
import SkeletonLoader from "../components/common/SkeletonLoader";
import ConfirmationModal from "../components/common/ConfirmationModal";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const { models } = useModels();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; sessionId: number | null }>({
    isOpen: false,
    sessionId: null,
  });

  useEffect(() => {
    loadSessions();
  }, []);

  // Filter sessions based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSessions(sessions);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = sessions.filter(
      (session) =>
        session.title?.toLowerCase().includes(query) ||
        session.last_message?.content.toLowerCase().includes(query)
    );
    setFilteredSessions(filtered);
  }, [searchQuery, sessions]);

  const loadSessions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSessions();
      setSessions(data);
      setFilteredSessions(data);
    } catch (err: any) {
      console.error('Failed to load sessions:', err);
      setError(err.message || err.response?.data?.detail || 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditTitle = (session: Session) => {
    setEditingSessionId(session.id);
    setEditTitle(session.title || "");
  };

  const handleSaveTitle = async (sessionId: number) => {
    if (editTitle.trim().length > 255) {
      showError("Title must be less than 255 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateSession(sessionId, editTitle.trim() || null);
      setEditingSessionId(null);
      setEditTitle("");
      showSuccess("Session title updated successfully");
      loadSessions();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update title";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (sessionId: number) => {
    setDeleteConfirm({ isOpen: true, sessionId });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.sessionId) return;

    setIsSubmitting(true);
    try {
      await deleteSession(deleteConfirm.sessionId);
      showSuccess("Session deleted successfully");
      setDeleteConfirm({ isOpen: false, sessionId: null });
      loadSessions();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete session";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setEditTitle("");
  };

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

  // Group sessions by date
  const groupedSessions = useMemo(() => {
    const groups: { today: Session[]; yesterday: Session[]; older: Session[] } = {
      today: [],
      yesterday: [],
      older: [],
    };

    filteredSessions.forEach((session) => {
      const date = new Date(session.updated_at || session.created_at);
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
  }, [filteredSessions]);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#0a0a0a',
        padding: '24px',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <SkeletonLoader height="60px" count={1} />
          <div style={{ marginTop: '24px' }}>
            <SkeletonLoader height="120px" count={3} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0a0a0a',
      color: '#ffffff',
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      {/* Header Bar */}
      <div style={{
        backgroundColor: '#0f0f0f',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '16px 24px',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <h1 style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: '600',
            color: '#ffffff',
          }}>
            Evaluation Sessions
          </h1>
          <ProfileDropdown onLogout={logout} />
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '24px',
      }}>
        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#ef4444',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span>{error}</span>
            <button
              onClick={() => {
                setError(null);
                loadSessions();
              }}
              style={{
                marginLeft: '12px',
                padding: '4px 12px',
                backgroundColor: 'transparent',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '6px',
                color: '#ef4444',
                fontSize: '12px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Search and New Session Button */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '24px',
          alignItems: 'center',
        }}>
          <div style={{ flex: 1, maxWidth: '400px' }}>
            <SessionSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />
          </div>
          <button
            onClick={() => setShowModal(true)}
            disabled={isSubmitting}
            style={{
              padding: '12px 24px',
              backgroundColor: '#3b82f6',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 0.2s',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.backgroundColor = '#3b82f6';
              }
            }}
          >
            + New Session
          </button>
        </div>

        {/* Sessions List */}
        {filteredSessions.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            color: '#9ca3af',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
            <h3 style={{
              margin: '0 0 8px',
              fontSize: '18px',
              fontWeight: '600',
              color: '#ffffff',
            }}>
              {searchQuery ? 'No sessions found' : 'No sessions yet'}
            </h3>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#9ca3af',
            }}>
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Create your first evaluation session to get started!'}
            </p>
          </div>
        ) : (
          <div>
            {/* Today */}
            {groupedSessions.today.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#9ca3af',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '12px',
                  paddingLeft: '4px',
                }}>
                  Today
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '16px',
                }}>
                  {groupedSessions.today.map((session) => {
                    const model = session.model_id ? models.find(m => m.id === session.model_id) : null;
                    return (
                      <SessionCard
                        key={session.id}
                        session={session}
                        model={model}
                        isEditing={editingSessionId === session.id}
                        editTitle={editTitle}
                        isSubmitting={isSubmitting}
                        onTitleClick={() => navigate(`/workspace/${session.id}`)}
                        onEditClick={() => handleEditTitle(session)}
                        onDeleteClick={() => handleDeleteClick(session.id)}
                        onEditTitleChange={setEditTitle}
                        onSaveEdit={() => handleSaveTitle(session.id)}
                        onCancelEdit={handleCancelEdit}
                        formatRelativeTime={formatRelativeTime}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Yesterday */}
            {groupedSessions.yesterday.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#9ca3af',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '12px',
                  paddingLeft: '4px',
                }}>
                  Yesterday
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '16px',
                }}>
                  {groupedSessions.yesterday.map((session) => {
                    const model = session.model_id ? models.find(m => m.id === session.model_id) : null;
                    return (
                      <SessionCard
                        key={session.id}
                        session={session}
                        model={model}
                        isEditing={editingSessionId === session.id}
                        editTitle={editTitle}
                        isSubmitting={isSubmitting}
                        onTitleClick={() => navigate(`/workspace/${session.id}`)}
                        onEditClick={() => handleEditTitle(session)}
                        onDeleteClick={() => handleDeleteClick(session.id)}
                        onEditTitleChange={setEditTitle}
                        onSaveEdit={() => handleSaveTitle(session.id)}
                        onCancelEdit={handleCancelEdit}
                        formatRelativeTime={formatRelativeTime}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Older */}
            {groupedSessions.older.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: '#9ca3af',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '12px',
                  paddingLeft: '4px',
                }}>
                  Older
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '16px',
                }}>
                  {groupedSessions.older.map((session) => {
                    const model = session.model_id ? models.find(m => m.id === session.model_id) : null;
                    return (
                      <SessionCard
                        key={session.id}
                        session={session}
                        model={model}
                        isEditing={editingSessionId === session.id}
                        editTitle={editTitle}
                        isSubmitting={isSubmitting}
                        onTitleClick={() => navigate(`/workspace/${session.id}`)}
                        onEditClick={() => handleEditTitle(session)}
                        onDeleteClick={() => handleDeleteClick(session.id)}
                        onEditTitleChange={setEditTitle}
                        onSaveEdit={() => handleSaveTitle(session.id)}
                        onCancelEdit={handleCancelEdit}
                        formatRelativeTime={formatRelativeTime}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal && (
        <ConfigurationModal
          onSubmit={() => {
            setShowModal(false);
            showSuccess("Session created successfully");
            loadSessions();
          }}
          onClose={() => setShowModal(false)}
        />
      )}

      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        title="Delete Session"
        message="Are you sure you want to delete this session? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm({ isOpen: false, sessionId: null })}
      />
    </div>
  );
};

// Session Card Component
interface SessionCardProps {
  session: Session;
  model: { name: string } | null | undefined;
  isEditing: boolean;
  editTitle: string;
  isSubmitting: boolean;
  onTitleClick: () => void;
  onEditClick: () => void;
  onDeleteClick: () => void;
  onEditTitleChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  formatRelativeTime: (dateString: string) => string;
}

const SessionCard: React.FC<SessionCardProps> = ({
  session,
  model,
  isEditing,
  editTitle,
  isSubmitting,
  onTitleClick,
  onEditClick,
  onDeleteClick,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit,
  formatRelativeTime,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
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

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative',
        padding: '20px',
        backgroundColor: '#1a1a1a',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        cursor: isEditing ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
      onClick={!isEditing ? onTitleClick : undefined}
      onMouseEnter={(e) => {
        if (!isEditing) {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.backgroundColor = '#1f1f1f';
        }
      }}
      onMouseLeave={(e) => {
        if (!isEditing) {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.backgroundColor = '#1a1a1a';
        }
      }}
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
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '14px',
              fontFamily: "Inter, sans-serif",
              backgroundColor: '#0f0f0f',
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
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#3b82f6',
              color: 'white',
              cursor: 'pointer',
              fontSize: '13px',
              fontFamily: 'inherit',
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
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: 'transparent',
              color: '#9ca3af',
              cursor: 'pointer',
              fontSize: '13px',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Title */}
              <h3 style={{
                margin: '0 0 8px',
                fontSize: '16px',
                fontWeight: '600',
                color: '#ffffff',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {session.title || 'Untitled Session'}
              </h3>
              
              {/* Model Badge */}
              {model && (
                <div style={{
                  display: 'inline-block',
                  padding: '4px 8px',
                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#60a5fa',
                  marginBottom: '12px',
                }}>
                  {model.name}
                </div>
              )}
            </div>
            
            {/* Menu button */}
            {isHovered && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                style={{
                  padding: '6px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  fontSize: '18px',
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

          {/* Meta Information */}
          <div style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            fontSize: '13px',
            color: '#9ca3af',
          }}>
            {session.message_count !== undefined && session.message_count > 0 && (
              <span>{session.message_count} {session.message_count === 1 ? 'msg' : 'msgs'}</span>
            )}
            {(session.updated_at || session.created_at) && (
              <span style={{ color: '#6b7280' }}>
                {formatRelativeTime(session.updated_at || session.created_at)}
              </span>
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
                marginTop: '8px',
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
                  onEditClick();
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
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
                  onDeleteClick();
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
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

export default DashboardPage;
