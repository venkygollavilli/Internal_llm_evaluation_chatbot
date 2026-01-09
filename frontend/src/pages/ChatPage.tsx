import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { getMessages, sendMessage } from "../services/messageService";
import { Message } from "../types/message";
import ChatMessage from "../components/chat/ChatMessage";
import MessageInput from "../components/chat/MessageInput";

const ChatPage = () => {
  const { sessionId } = useParams();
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
    } catch (err: any) {
      console.error('Failed to load messages:', err);
      setError(err.message || err.response?.data?.detail || 'Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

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
    } catch (err: any) {
      console.error('Failed to send message:', err);
      setError(err.message || err.response?.data?.detail || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Loading messages...</p>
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
