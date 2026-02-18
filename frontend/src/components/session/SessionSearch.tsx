import { useState } from 'react';

interface SessionSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const SessionSearch: React.FC<SessionSearchProps> = ({ searchQuery, onSearchChange }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        style={{
          position: 'absolute',
          left: '12px',
          color: '#6b7280',
          pointerEvents: 'none',
        }}
      >
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.35-4.35"></path>
      </svg>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search sessions..."
        style={{
          width: '100%',
          padding: '10px 12px 10px 36px',
          borderRadius: '8px',
          border: isFocused
            ? '1px solid rgba(59, 130, 246, 0.4)'
            : '1px solid rgba(255, 255, 255, 0.1)',
          backgroundColor: '#1a1a1a',
          color: '#ffffff',
          fontSize: '13px',
          fontFamily: "Inter, sans-serif",
          outline: 'none',
          transition: 'border-color 0.2s ease',
        }}
      />
    </div>
  );
};

export default SessionSearch;
