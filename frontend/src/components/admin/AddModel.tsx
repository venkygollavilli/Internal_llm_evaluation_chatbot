// frontend/src/components/admin/AddModel.tsx
import React, { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { createModel, AdminServiceError } from '../../services/adminService';
import { getModels } from '../../services/modelService';
import { sanitizeString, sanitizeUrl } from '../../utils/sanitize';
import { LLMModel } from '../../types/model';

const AddModel = () => {
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'active' | 'taken_down'>('active');
  const [provider, setProvider] = useState<'groq' | 'azure' | 'mock'>('groq');
  const [maxTokensLimit, setMaxTokensLimit] = useState(4096);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [models, setModels] = useState<LLMModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(true);

  const loadModels = async () => {
    try {
      setIsLoadingModels(true);
      const data = await getModels();
      setModels(data);
    } catch (error: unknown) {
      console.error('Failed to load models:', error);
    } finally {
      setIsLoadingModels(false);
    }
  };

  useEffect(() => {
    loadModels();
  }, []);

  const validateForm = (): string | null => {
    if (!name || !name.trim()) {
      return 'Model name is required';
    }
    if (name.trim().length > 100) {
      return 'Model name must be less than 100 characters';
    }
    if (!identifier || !identifier.trim()) {
      return 'Model identifier is required';
    }
    if (identifier.trim().length > 200) {
      return 'Model identifier must be less than 200 characters';
    }
    if (provider === 'azure') {
      if (!baseUrl || !baseUrl.trim()) {
        return 'Base URL is required for Azure provider';
      }
      try {
        const url = new URL(baseUrl.trim());
        if (!['http:', 'https:'].includes(url.protocol)) {
          return 'Base URL must use http or https protocol';
        }
      } catch {
        return 'Invalid base URL format';
      }
    } else if (provider === 'groq') {
      if (!baseUrl || !baseUrl.trim()) {
        setBaseUrl('groq://api.groq.com');
      }
    }
    if (maxTokensLimit < 1 || maxTokensLimit > 100000) {
      return 'Max tokens limit must be between 1 and 100000';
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

    const sanitizedName = sanitizeString(name.trim());
    const sanitizedIdentifier = sanitizeString(identifier.trim());
    const sanitizedDescription = description ? sanitizeString(description.trim()) : '';
    let sanitizedBaseUrl = baseUrl.trim();

    if (provider === 'azure' && sanitizedBaseUrl) {
      const url = sanitizeUrl(sanitizedBaseUrl);
      if (!url) {
        showError('Invalid base URL format');
        return;
      }
      sanitizedBaseUrl = url;
    }

    setIsSubmitting(true);
    try {
      await createModel({
        name: sanitizedName,
        model_identifier: sanitizedIdentifier,
        base_url: sanitizedBaseUrl || (provider === 'groq' ? 'groq://api.groq.com' : ''),
        description: sanitizedDescription || undefined,
        status,
        provider,
        max_tokens_limit: maxTokensLimit,
      });
      showSuccess('Model added successfully!');
      // Reset form
      setName('');
      setIdentifier('');
      setBaseUrl('');
      setDescription('');
      setStatus('active');
      setProvider('groq');
      setMaxTokensLimit(4096);
      // Reload models list
      await loadModels();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to add model';
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '24px',
    }}>
      {/* Add Model Form */}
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
          Add New LLM Model
        </h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Model Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Display name for the model (e.g., Llama 2 70B)
            </p>
            <input
              type="text"
              placeholder="e.g., Llama 2 70B"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
              disabled={isSubmitting}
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
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Model Identifier <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              {provider === 'groq' 
                ? 'Groq model ID (e.g., llama3-70b-8192, mixtral-8x7b-32768)' 
                : 'Model identifier used by the provider'}
            </p>
            <input
              type="text"
              placeholder={provider === 'groq' ? 'e.g., llama3-70b-8192' : 'e.g., llama-2-70b'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              maxLength={200}
              disabled={isSubmitting}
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
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Provider <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Select the LLM provider
            </p>
            <select
              value={provider}
              onChange={(e) => {
                setProvider(e.target.value as 'groq' | 'azure' | 'mock');
                if (e.target.value === 'groq') {
                  setBaseUrl('');
                }
              }}
              disabled={isSubmitting}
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
              <option value="groq" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Groq (for testing)</option>
              <option value="azure" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Azure vLLM</option>
              <option value="mock" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Mock (testing only)</option>
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Base URL {provider === 'azure' && <span style={{ color: '#ef4444' }}>*</span>}
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              {provider === 'groq' 
                ? 'Not required for Groq (uses default endpoint)' 
                : 'Base URL for Azure vLLM endpoint (e.g., https://vllm-llama2.azure.com/v1)'}
            </p>
            <input
              type="url"
              placeholder={provider === 'groq' ? 'Not required for Groq' : 'e.g., https://vllm-llama2.azure.com/v1'}
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              required={provider === 'azure'}
              disabled={isSubmitting || provider === 'groq'}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: provider === 'groq' ? '#6b7280' : '#ffffff',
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
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Description
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Optional description of the model
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                resize: 'vertical',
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
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Model availability status
            </p>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'active' | 'taken_down')}
              disabled={isSubmitting}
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
              <option value="active" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Active</option>
              <option value="taken_down" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Taken Down</option>
            </select>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Max Tokens Limit <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Maximum tokens allowed for this model (1-100000)
            </p>
            <input
              type="number"
              value={maxTokensLimit}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (!isNaN(value) && value >= 1 && value <= 100000) {
                  setMaxTokensLimit(value);
                }
              }}
              min={1}
              max={100000}
              required
              disabled={isSubmitting}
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

          <button
            type="submit"
            disabled={isSubmitting}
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
            {isSubmitting ? 'Adding...' : 'Add Model'}
          </button>
        </form>
      </div>

      {/* Models List */}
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
          Existing Models
        </h3>
        {isLoadingModels ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#9ca3af',
            fontSize: '14px',
          }}>
            Loading models...
          </div>
        ) : models.length === 0 ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#9ca3af',
            fontSize: '14px',
          }}>
            No models found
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
                    Name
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
                    Status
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
                    Max Tokens
                  </th>
                </tr>
              </thead>
              <tbody>
                {models.map((model) => (
                  <tr
                    key={model.id}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <td style={{
                      padding: '12px',
                      fontSize: '14px',
                      color: '#ffffff',
                    }}>
                      <div>
                        <div style={{ fontWeight: '500' }}>{model.name}</div>
                        {model.description && (
                          <div style={{
                            fontSize: '12px',
                            color: '#9ca3af',
                            marginTop: '4px',
                          }}>
                            {model.description}
                          </div>
                        )}
                      </div>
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
                        backgroundColor: model.status === 'active' 
                          ? 'rgba(34, 197, 94, 0.2)' 
                          : 'rgba(239, 68, 68, 0.2)',
                        color: model.status === 'active' 
                          ? '#4ade80' 
                          : '#f87171',
                      }}>
                        {model.status || 'active'}
                      </span>
                    </td>
                    <td style={{
                      padding: '12px',
                      fontSize: '14px',
                      color: '#9ca3af',
                    }}>
                      {model.max_tokens_limit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddModel;
