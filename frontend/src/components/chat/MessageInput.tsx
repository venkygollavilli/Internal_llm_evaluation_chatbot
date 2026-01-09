import { useState } from "react";

interface Props {
  onSend: (text: string) => Promise<void>;
  isSending?: boolean;
}

const MessageInput = ({ onSend, isSending = false }: Props) => {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    const trimmedText = text.trim();
    
    // Validation
    if (!trimmedText) {
      setError("Message cannot be empty");
      return;
    }
    if (trimmedText.length > 10000) {
      setError("Message is too long (max 10000 characters)");
      return;
    }

    setError(null);
    try {
      await onSend(trimmedText);
      setText(""); // Clear input on success
    } catch (err) {
      // Error handling is done in parent component
      console.error("Error sending message:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSending) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ marginTop: '20px' }}>
      {error && (
        <div style={{ 
          color: 'red', 
          fontSize: '12px', 
          marginBottom: '5px' 
        }}>
          {error}
        </div>
      )}
      <div style={{ display: 'flex', gap: '10px' }}>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          onKeyPress={handleKeyPress}
          placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
          disabled={isSending}
          rows={3}
          maxLength={10000}
          style={{ 
            flex: 1, 
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            resize: 'vertical',
            fontFamily: 'inherit',
            fontSize: '14px'
          }}
        />
        <button 
          onClick={handleSend} 
          disabled={isSending || !text.trim()}
          style={{
            padding: '10px 20px',
            backgroundColor: (isSending || !text.trim()) ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: (isSending || !text.trim()) ? 'not-allowed' : 'pointer',
            alignSelf: 'flex-end'
          }}
        >
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </div>
      <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
        {text.length}/10000 characters
      </div>
    </div>
  );
};

export default MessageInput;
