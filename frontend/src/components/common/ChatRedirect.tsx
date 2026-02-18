// frontend/src/components/common/ChatRedirect.tsx
import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ChatRedirect = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionId) {
      navigate(`/workspace/${sessionId}`, { replace: true });
    } else {
      navigate('/workspace', { replace: true });
    }
  }, [sessionId, navigate]);

  return null;
};

export default ChatRedirect;
