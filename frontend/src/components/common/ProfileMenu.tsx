import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface ProfileMenuProps {
  username: string;
  role?: string;
  onLogout: () => void;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({ username, role, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div style={{ position: 'relative' }} ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 12px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: isOpen ? '#2c2c2c' : 'transparent',
          cursor: 'pointer',
          transition: 'background-color 0.2s',
          width: '100%',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#3b82f6',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: '600',
            flexShrink: 0,
          }}
        >
          {username?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
          <div
            style={{
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {username || 'User'}
          </div>
          {role === 'admin' && (
            <div
              style={{
                fontSize: '12px',
                color: '#b4b4b4',
              }}
            >
              Admin
            </div>
          )}
        </div>
        <span style={{ color: '#71717a', fontSize: '12px' }}>▼</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            marginBottom: '8px',
            backgroundColor: '#2f2f2f',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
            zIndex: 100,
            overflow: 'hidden',
          }}
        >
          <button
            onClick={() => {
              setIsOpen(false);
              // Navigate to profile/settings if needed
            }}
            style={{
              width: '100%',
              padding: '10px 16px',
              textAlign: 'left',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '14px',
              fontFamily: "Inter, sans-serif",
            }}
          >
            Profile
          </button>
          <button
            onClick={() => {
              setIsOpen(false);
              // Navigate to settings if needed
            }}
            style={{
              width: '100%',
              padding: '10px 16px',
              textAlign: 'left',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '14px',
              fontFamily: "Inter, sans-serif",
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            Settings
          </button>
          {role === 'admin' && (
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/admin');
              }}
              style={{
                width: '100%',
                padding: '10px 16px',
                textAlign: 'left',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: '14px',
                fontFamily: "Inter, sans-serif",
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              Admin Panel
            </button>
          )}
          <button
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            style={{
              width: '100%',
              padding: '10px 16px',
              textAlign: 'left',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '14px',
              fontFamily: "Inter, sans-serif",
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
