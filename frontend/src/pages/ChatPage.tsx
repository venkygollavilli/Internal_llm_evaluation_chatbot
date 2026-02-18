import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useToast } from "../contexts/ToastContext";
import { getMessages, sendMessage } from "../services/messageService";
import { Message } from "../types/message";
import ChatMessage from "../components/chat/ChatMessage";
import MessageInput from "../components/chat/MessageInput";
import SkeletonLoader from "../components/common/SkeletonLoader";

const ChatPage = () => {
  const { sessionId } = useParams();
  const { showError } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const loadMessages = useCallback(async () => {
    if (!sessionId) {
      setError('Invalid session ID');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await getMessages(Number(sessionId));
      setMessages(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load messages';
      console.error('Failed to load messages:', err);
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, showError]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = async (content: string) => {
    if (!sessionId) {
      setError('Invalid session ID');
      return;
    }

    setIsSending(true);
    setError(null);
    try {
      await sendMessage(Number(sessionId), content);
      // Reload messages to get the response
      await loadMessages();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      console.error('Failed to send message:', err);
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
        <SkeletonLoader height="80px" count={3} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h2>Chat Session #{sessionId}</h2>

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
            onClick={() => setError(null)} 
            style={{ marginLeft: '10px', padding: '2px 8px' }}
          >
            Dismiss
          </button>
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        {messages.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No messages yet. Start the conversation!</p>
        ) : (
          messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} onFeedbackSubmitted={loadMessages} />
          ))
        )}
      </div>

      <MessageInput onSend={handleSend} isSending={isSending} />
    </div>
  );
};

export default ChatPage;
