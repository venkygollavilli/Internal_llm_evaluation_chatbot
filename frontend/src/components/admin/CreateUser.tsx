// frontend/src/components/admin/CreateUser.tsx
import React, { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { createUser, getUsers, deleteUser, AdminServiceError } from '../../services/adminService';
import { sanitizeUsername, sanitizeEmail } from '../../utils/sanitize';
import { User } from '../../types/auth';
import ConfirmationModal from '../common/ConfirmationModal';

const CreateUser = () => {
  const { showSuccess, showError } = useToast();
  const { user: currentUser } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; userId: number | null; username: string }>({
    isOpen: false,
    userId: null,
    username: '',
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const loadUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const data = await getUsers();
      setUsers(data);
    } catch (error: unknown) {
      if (error instanceof AdminServiceError && error.statusCode === 404) {
        // Endpoint might not exist yet, set empty array
        setUsers([]);
      } else {
        console.error('Failed to load users:', error);
      }
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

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

    const validationError = validateForm();
    if (validationError) {
      showError(validationError);
      return;
    }

    const sanitizedUsername = sanitizeUsername(username.trim());
    const sanitizedEmail = sanitizeEmail(email.trim());

    if (!sanitizedUsername) {
      showError('Invalid username format');
      return;
    }

    if (!sanitizedEmail) {
      showError('Invalid email format');
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser({ 
        username: sanitizedUsername, 
        email: sanitizedEmail, 
        password, 
        role 
      });
      showSuccess('User created successfully!');
      // Reset form
      setUsername('');
      setEmail('');
      setPassword('');
      setRole('user');
      // Reload users list
      await loadUsers();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to create user';
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (userId: number, username: string) => {
    setDeleteConfirm({ isOpen: true, userId, username });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.userId) return;

    setIsDeleting(true);
    try {
      await deleteUser(deleteConfirm.userId);
      showSuccess('User deleted successfully');
      setDeleteConfirm({ isOpen: false, userId: null, username: '' });
      await loadUsers();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete user';
      showError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '24px',
    }}>
      {/* Create User Form */}
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '24px',
      }}>
        <h3 style={{
          margin: '0 0 20px',
          fontSize: '18px',
          fontWeight: '600',
          color: '#ffffff',
        }}>
          Create New User
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="create-username" style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Username <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              At least 3 characters, alphanumeric and underscores only
            </p>
            <input
              id="create-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={100}
              disabled={isSubmitting}
              placeholder="Enter username"
              aria-required="true"
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="create-email" style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Email <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Valid email address
            </p>
            <input
              id="create-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              placeholder="user@example.com"
              aria-required="true"
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="create-password" style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Password <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              At least 5 characters long
            </p>
            <input
              id="create-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              maxLength={128}
              disabled={isSubmitting}
              placeholder="Enter password"
              aria-required="true"
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label htmlFor="create-role" style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Role <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              User or Admin privileges
            </p>
            <select
              id="create-role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
              disabled={isSubmitting}
              aria-required="true"
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              }}
            >
              <option value="user" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>User</option>
              <option value="admin" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Admin</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            aria-label="Create user"
            style={{
              width: '100%',
              padding: '12px 24px',
              backgroundColor: isSubmitting ? 'rgba(59, 130, 246, 0.5)' : '#3b82f6',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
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
            {isSubmitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>

      {/* Users List */}
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '24px',
      }}>
        <h3 style={{
          margin: '0 0 20px',
          fontSize: '18px',
          fontWeight: '600',
          color: '#ffffff',
        }}>
          Existing Users
        </h3>
        {isLoadingUsers ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#9ca3af',
            fontSize: '14px',
          }}>
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#9ca3af',
            fontSize: '14px',
          }}>
            No users found
          </div>
        ) : (
          <div style={{
            overflowX: 'auto',
          }}
          className="dark-scrollbar"
          >
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
            }}>
              <thead>
                <tr style={{
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                }}>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Username
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Email
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Role
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Created
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'right',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <td style={{
                      padding: '12px',
                      fontSize: '14px',
                      color: '#ffffff',
                    }}>
                      {user.username}
                    </td>
                    <td style={{
                      padding: '12px',
                      fontSize: '14px',
                      color: '#9ca3af',
                    }}>
                      {user.email}
                    </td>
                    <td style={{
                      padding: '12px',
                      fontSize: '14px',
                    }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: user.role === 'admin' 
                          ? 'rgba(59, 130, 246, 0.2)' 
                          : 'rgba(107, 114, 128, 0.2)',
                        color: user.role === 'admin' 
                          ? '#60a5fa' 
                          : '#9ca3af',
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{
                      padding: '12px',
                      fontSize: '13px',
                      color: '#9ca3af',
                    }}>
                      {user.created_at ? formatDate(user.created_at) : '-'}
                    </td>
                    <td style={{
                      padding: '12px',
                      textAlign: 'right',
                    }}>
                      {currentUser?.id !== user.id ? (
                        <button
                          onClick={() => handleDeleteClick(user.id, user.username)}
                          disabled={isDeleting}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: 'transparent',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            color: '#ef4444',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                            fontFamily: 'inherit',
                            transition: 'all 0.2s',
                            opacity: isDeleting ? 0.5 : 1,
                          }}
                          onMouseEnter={(e) => {
                            if (!isDeleting) {
                              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isDeleting) {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }
                          }}
                        >
                          Delete
                        </button>
                      ) : (
                        <span style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          fontStyle: 'italic',
                        }}>
                          Current user
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        title="Delete User"
        message={`Are you sure you want to delete user "${deleteConfirm.username}"? This action cannot be undone and will delete all associated sessions and messages.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm({ isOpen: false, userId: null, username: '' })}
      />
    </div>
  );
};

export default CreateUser;
