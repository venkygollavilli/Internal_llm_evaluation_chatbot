// frontend/src/pages/ChatWorkspacePage.tsx
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { getSessions, updateSession, deleteSession } from "../services/sessionService";
import { getMessages, sendMessage } from "../services/messageService";
import { getModels } from "../services/modelService";
import { Session } from "../types/session";
import { Message } from "../types/message";
import { LLMModel } from "../types/model";
import ConfigurationModal from "../components/session/ConfigurationModal";
import SessionList from "../components/session/SessionList";
import SessionSearch from "../components/session/SessionSearch";
import ChatMessage from "../components/chat/ChatMessage";
import ChatMessageSkeleton from "../components/chat/ChatMessageSkeleton";
import TypingIndicator from "../components/chat/TypingIndicator";
import ChatHeader from "../components/chat/ChatHeader";
import MessageInput from "../components/chat/MessageInput";
import ProfileDropdown from "../components/common/ProfileDropdown";
import ConfirmationModal from "../components/common/ConfirmationModal";

const ChatWorkspacePage = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  
  // Sessions state
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; sessionId: number | null }>({
    isOpen: false,
    sessionId: null,
  });

  // Models state
  const [models, setModels] = useState<LLMModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(true);

  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load models
  const loadModels = useCallback(async () => {
    setIsLoadingModels(true);
    try {
      const data = await getModels();
      setModels(data);
    } catch (err: unknown) {
      console.error('Failed to load models:', err);
    } finally {
      setIsLoadingModels(false);
    }
  }, []);

  // Load sessions
  const loadSessions = useCallback(async () => {
    setIsLoadingSessions(true);
    setSessionsError(null);
    try {
      const data = await getSessions();
      // Fetch last message for each session
      const sessionsWithLastMessage = await Promise.all(
        data.map(async (session) => {
          try {
            const messages = await getMessages(session.id);
            if (messages.length > 0) {
              const lastMsg = messages[messages.length - 1];
              return {
                ...session,
                last_message: {
                  content: lastMsg.content,
                  created_at: lastMsg.created_at,
                  role: lastMsg.role,
                },
              };
            }
            return session;
          } catch {
            return session;
          }
        })
      );
      setSessions(sessionsWithLastMessage);
      setFilteredSessions(sessionsWithLastMessage);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load sessions';
      console.error('Failed to load sessions:', err);
      setSessionsError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoadingSessions(false);
    }
  }, [showError]);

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

  // Load messages for selected session
  const loadMessages = useCallback(async (selectedSessionId: number) => {
    setIsLoadingMessages(true);
    setChatError(null);
    try {
      const data = await getMessages(selectedSessionId);
      setMessages(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load messages';
      console.error('Failed to load messages:', err);
      setChatError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [showError]);

  // Load models and sessions on mount
  useEffect(() => {
    loadModels();
    loadSessions();
  }, [loadModels, loadSessions]);

  // Load messages when sessionId changes
  useEffect(() => {
    if (sessionId) {
      const id = Number(sessionId);
      if (!isNaN(id)) {
        loadMessages(id);
        // Refresh sessions to update last message
        loadSessions();
      }
    } else {
      setMessages([]);
    }
  }, [sessionId, loadMessages, loadSessions]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Get current session and model
  const currentSession = sessions.find(s => sessionId && s.id === Number(sessionId));
  const currentModel = currentSession?.model_id 
    ? models.find(m => m.id === currentSession.model_id) 
    : null;

  // Session management handlers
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

  const handleHeaderTitleChange = async (title: string) => {
    if (!sessionId) return;
    const id = Number(sessionId);
    if (isNaN(id)) return;

    if (title.trim().length > 255) {
      showError("Title must be less than 255 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateSession(id, title.trim() || null);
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
      
      // If deleted session was active, navigate away
      if (sessionId && Number(sessionId) === deleteConfirm.sessionId) {
        navigate('/workspace');
      }
      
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

  const handleSessionClick = (sessionId: number) => {
    navigate(`/workspace/${sessionId}`);
  };

  // Chat handlers
  const handleSend = async (content: string) => {
    if (!sessionId) {
      setChatError('No session selected');
      return;
    }

    setIsSending(true);
    setChatError(null);
    try {
      await sendMessage(Number(sessionId), content);
      // Reload messages to get the response
      await loadMessages(Number(sessionId));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      console.error('Failed to send message:', err);
      setChatError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        backgroundColor: '#0a0a0a',
      }}
    >
      {/* Left Sidebar - Sessions List */}
      <div
        style={{
          width: '300px',
          minWidth: '280px',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0f0f0f',
          overflow: 'hidden',
        }}
      >
        {/* Sidebar Header */}
        <div
          style={{
            padding: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            backgroundColor: '#0f0f0f',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '12px' }}>
            Sessions
          </h2>
          <SessionSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        </div>

        {/* Sessions List Content */}
        <div 
          style={{ 
            flex: 1, 
            overflowY: 'auto', 
            padding: '8px',
          }}
          className="dark-scrollbar"
        >
          {sessionsError && (
            <div
              style={{
                color: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                padding: '8px 12px',
                borderRadius: '6px',
                marginBottom: '8px',
                fontSize: '12px',
              }}
            >
              {sessionsError}
              <button
                onClick={() => {
                  setSessionsError(null);
                  loadSessions();
                }}
                style={{
                  marginLeft: '8px',
                  padding: '2px 6px',
                  fontSize: '11px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#ef4444',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Retry
              </button>
            </div>
          )}

          <button
            onClick={() => setShowModal(true)}
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: '12px 16px',
              marginBottom: '12px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              fontFamily: "Inter, sans-serif",
              transition: 'background-color 0.2s',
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

          <SessionList
            sessions={filteredSessions}
            editingSessionId={editingSessionId}
            editTitle={editTitle}
            isSubmitting={isSubmitting}
            selectedSessionId={sessionId ? Number(sessionId) : null}
            isLoading={isLoadingSessions}
            onSessionClick={handleSessionClick}
            onEditClick={handleEditTitle}
            onDeleteClick={handleDeleteClick}
            onEditTitleChange={setEditTitle}
            onSaveEdit={handleSaveTitle}
            onCancelEdit={handleCancelEdit}
          />
        </div>

        {/* User Profile Section at Bottom */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            backgroundColor: '#0f0f0f',
          }}
        >
          <ProfileDropdown onLogout={logout} />
        </div>
      </div>

      {/* Right Side - Chat Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: '#0a0a0a',
        }}
      >
        {!sessionId ? (
          // No session selected - show empty state
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px',
              color: '#9ca3af',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
            <h2 style={{ margin: '0 0 8px 0', color: '#ffffff', fontSize: '20px', fontWeight: '600' }}>
              Select a Session
            </h2>
            <p style={{ margin: 0, textAlign: 'center', maxWidth: '400px', fontSize: '14px', color: '#9ca3af' }}>
              Choose a session from the left sidebar to start chatting, or create a new session to begin.
            </p>
            <button
              onClick={() => setShowModal(true)}
              style={{
                marginTop: '24px',
                padding: '12px 24px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                fontFamily: "Inter, sans-serif",
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
              }}
            >
              + Create New Session
            </button>
          </div>
        ) : (
          // Chat interface
          <>
            {/* Chat Header */}
            <ChatHeader
              session={currentSession || null}
              model={currentModel || null}
              onTitleChange={handleHeaderTitleChange}
            />

            {/* Messages Area */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '0',
                backgroundColor: '#0a0a0a',
                display: 'flex',
                flexDirection: 'column',
              }}
              className="dark-scrollbar"
            >
              {chatError && (
                <div
                  style={{
                    margin: '16px auto',
                    maxWidth: '850px',
                    padding: '12px 24px',
                    color: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    borderRadius: '8px',
                    fontSize: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>{chatError}</span>
                  <button
                    onClick={() => setChatError(null)}
                    style={{
                      marginLeft: '12px',
                      padding: '4px 8px',
                      fontSize: '12px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#ef4444',
                      cursor: 'pointer',
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {isLoadingMessages ? (
                <div style={{ padding: '24px 0', flex: 1 }}>
                  {messages.length > 0 ? (
                    <>
                      {messages.map((msg) => (
                        <ChatMessage
                          key={msg.id}
                          message={msg}
                          onFeedbackSubmitted={() => loadMessages(Number(sessionId))}
                        />
                      ))}
                      <TypingIndicator />
                    </>
                  ) : (
                    <>
                      <ChatMessageSkeleton isAssistant={false} />
                      <ChatMessageSkeleton isAssistant={true} />
                      <ChatMessageSkeleton isAssistant={false} />
                    </>
                  )}
                </div>
              ) : messages.length === 0 ? (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px',
                    color: '#9ca3af',
                  }}
                >
                  <p style={{ fontSize: '15px', margin: 0, color: '#9ca3af' }}>
                    No messages yet. Start the conversation!
                  </p>
                </div>
              ) : (
                <div style={{ padding: '24px 0', flex: 1 }}>
                  {messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      onFeedbackSubmitted={() => loadMessages(Number(sessionId))}
                    />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}

              {/* Message Input - Sticky at bottom */}
              <MessageInput onSend={handleSend} isSending={isSending} />
            </div>
          </>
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

export default ChatWorkspacePage;
