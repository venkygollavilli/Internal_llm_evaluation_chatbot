// frontend/src/pages/DashboardPage.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getSessions, updateSession, deleteSession } from "../services/sessionService";
import { Session } from "../types/session";
import ConfigurationModal from "../components/session/ConfigurationModal";
import SessionList from "../components/session/SessionList";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSessions();
      setSessions(data);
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
    // Validation
    if (editTitle.trim().length > 255) {
      alert("Title must be less than 255 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateSession(sessionId, editTitle.trim() || null);
      setEditingSessionId(null);
      setEditTitle("");
      loadSessions(); // Refresh list
    } catch (error: any) {
      alert(error.message || error.response?.data?.detail || "Failed to update title");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSession = async (sessionId: number) => {
    if (!window.confirm("Are you sure you want to delete this session? This action cannot be undone.")) {
      return;
    }
    setIsSubmitting(true);
    try {
      await deleteSession(sessionId);
      loadSessions(); // Refresh list
    } catch (error: any) {
      alert(error.message || error.response?.data?.detail || "Failed to delete session");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setEditTitle("");
  };

  if (isLoading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', textAlign: 'center' }}>
        <p>Loading sessions...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Evaluation Sessions</h2>
        <div>
          {user?.role === 'admin' && (
            <button onClick={() => navigate('/admin')} style={{ marginRight: '10px' }}>
              Admin Panel
            </button>
          )}
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffebee', 
          padding: '10px', 
          borderRadius: '4px',
          marginBottom: '15px'
        }}>
          {error}
          <button 
            onClick={() => {
              setError(null);
              loadSessions();
            }} 
            style={{ marginLeft: '10px', padding: '2px 8px' }}
          >
            Retry
          </button>
        </div>
      )}

      <button onClick={() => setShowModal(true)} disabled={isSubmitting}>
        + New Session
      </button>

      <SessionList
        sessions={sessions}
        editingSessionId={editingSessionId}
        editTitle={editTitle}
        isSubmitting={isSubmitting}
        onSessionClick={(sessionId) => navigate(`/chat/${sessionId}`)}
        onEditClick={handleEditTitle}
        onDeleteClick={handleDeleteSession}
        onEditTitleChange={setEditTitle}
        onSaveEdit={handleSaveTitle}
        onCancelEdit={handleCancelEdit}
      />

      {showModal && (
        <ConfigurationModal
          onSubmit={() => {
            setShowModal(false);
            loadSessions();
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default DashboardPage;