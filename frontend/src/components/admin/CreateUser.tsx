// frontend/src/components/admin/CreateUser.tsx
import React, { useState } from 'react';
import { createUser} from '../../services/adminService';

const CreateUser = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): string | null => {
    if (!username || !username.trim()) {
      return 'Username is required';
    }
    if (username.trim().length < 3) {
      return 'Username must be at least 3 characters long';
    }
    if (!email || !email.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Invalid email format';
    }
    if (!password || password.length < 5) {
      return 'Password must be at least 5 characters long';
    }
    
    if (password.length > 128) {
      return 'Password must be less than 128 characters';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Client-side validation
    const validationError = validateForm();
    if (validationError) {
      setMessage({ type: 'error', text: validationError });
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser({ username, email, password, role });
      setMessage({ type: 'success', text: 'User created successfully!' });
      // Reset form
      setUsername('');
      setEmail('');
      setPassword('');
      setRole('user');
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || error.response?.data?.detail || 'Failed to create user'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h3>Create New User</h3>
      {message && (
        <p style={{ color: message.type === 'success' ? 'green' : 'red' }}>
          {message.text}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>Username:</label>
          <br />
          <input
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (message) setMessage(null);
            }}
            required
            minLength={3}
            maxLength={100}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
            placeholder="At least 3 characters"
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Email:</label>
          <br />
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (message) setMessage(null);
            }}
            required
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
            placeholder="user@example.com"
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Password:</label>
          <br />
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (message) setMessage(null);
            }}
            required
            minLength={6}
            maxLength={128}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
            placeholder="At least 6 characters"
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Role:</label>
          <br />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
            style={{ width: '100%', padding: '5px' }}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  );
};

export default CreateUser;