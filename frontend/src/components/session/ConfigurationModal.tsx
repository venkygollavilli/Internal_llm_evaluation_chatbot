// frontend/src/components/session/ConfigurationModal.tsx
import { useState } from "react";
import { useModels } from "../../hooks/useModels";
import { useToast } from "../../contexts/ToastContext";
import { createSession } from "../../services/sessionService";
import { sanitizeString } from "../../utils/sanitize";

interface Props {
  onSubmit: () => void;
  onClose: () => void;
}

const ConfigurationModal = ({ onSubmit, onClose }: Props) => {
  const { models, isLoading, error: modelsError } = useModels();
  const { showSuccess, showError } = useToast();
  const [title, setTitle] = useState("");
  const [modelId, setModelId] = useState<number | "">("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): string | null => {
    if (!modelId) {
      return "Please select a model";
    }
    if (temperature < 0 || temperature > 2) {
      return "Temperature must be between 0 and 2";
    }
    if (maxTokens < 1 || maxTokens > 100000) {
      return "Max tokens must be between 1 and 100000";
    }
    if (title && title.length > 255) {
      return "Title must be less than 255 characters";
    }
    if (systemPrompt && systemPrompt.length > 5000) {
      return "System prompt must be less than 5000 characters";
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      showError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const sanitizedTitle = title.trim() ? sanitizeString(title.trim()) : undefined;
      const sanitizedSystemPrompt = systemPrompt.trim() ? sanitizeString(systemPrompt.trim()) : "";

      await createSession({
        model_id: Number(modelId),
        title: sanitizedTitle,
        configuration: {
          temperature,
          max_tokens: maxTokens,
          top_p: 0.9,
          frequency_penalty: 0.0,
          presence_penalty: 0.0,
          system_prompt: sanitizedSystemPrompt,
        },
      });
      showSuccess("Session created successfully");
      onSubmit();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : "Failed to create session";
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative',
      }}
      className="dark-scrollbar"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'transparent',
            border: 'none',
            color: '#9ca3af',
            cursor: 'pointer',
            fontSize: '24px',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '8px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#9ca3af';
          }}
        >
          ×
        </button>

        {/* Header */}
        <div style={{
          padding: '24px 24px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: '600',
            color: '#ffffff',
          }}>
            Create New Session
          </h2>
          <p style={{
            margin: '8px 0 0',
            fontSize: '14px',
            color: '#9ca3af',
          }}>
            Configure your chat session settings
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: '24px' }}>
          {modelsError && (
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#ef4444',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px',
            }}>
              {modelsError}
            </div>
          )}

          {/* Session Title */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Session Title
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Optional: Give your session a name for easy identification
            </p>
            <input
              placeholder="My Evaluation Session"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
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

          {/* Model Selection */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              Model <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Select the LLM model to use for this session
            </p>
            {isLoading ? (
              <div style={{
                padding: '12px 16px',
                backgroundColor: '#0f0f0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#9ca3af',
                fontSize: '14px',
              }}>
                Loading models...
              </div>
            ) : models.length === 0 ? (
              <div style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                color: '#ef4444',
                fontSize: '14px',
              }}>
                No models available. Please contact an administrator.
              </div>
            ) : (
              <select
                value={modelId}
                onChange={(e) => setModelId(e.target.value ? Number(e.target.value) : "")}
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
                <option value="" style={{ backgroundColor: '#1a1a1a', color: '#9ca3af' }}>
                  Select a model
                </option>
                {models.map((model) => (
                  <option key={model.id} value={model.id} style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>
                    {model.name} {model.description && `- ${model.description}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Temperature and Max Tokens - 2 Column Layout */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            marginBottom: '24px',
          }}>
            {/* Temperature */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#ffffff',
              }}>
                Temperature
              </label>
              <p style={{
                margin: '0 0 8px 0',
                fontSize: '12px',
                color: '#9ca3af',
              }}>
                Controls randomness (0-2)
              </p>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: '3px',
                    background: '#0f0f0f',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="2"
                  value={temperature}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (!isNaN(value) && value >= 0 && value <= 2) {
                      setTemperature(value);
                    }
                  }}
                  disabled={isSubmitting}
                  style={{
                    width: '80px',
                    padding: '8px 12px',
                    backgroundColor: '#0f0f0f',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    textAlign: 'center',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Max Tokens */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#ffffff',
              }}>
                Max Tokens
              </label>
              <p style={{
                margin: '0 0 8px 0',
                fontSize: '12px',
                color: '#9ca3af',
              }}>
                Maximum response length
              </p>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input
                  type="range"
                  min="1"
                  max="4096"
                  step="1"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(Number(e.target.value))}
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: '3px',
                    background: '#0f0f0f',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                />
                <input
                  type="number"
                  min="1"
                  max={100000}
                  value={maxTokens}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    if (!isNaN(value) && value >= 1 && value <= 100000) {
                      setMaxTokens(value);
                    }
                  }}
                  disabled={isSubmitting}
                  style={{
                    width: '100px',
                    padding: '8px 12px',
                    backgroundColor: '#0f0f0f',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    textAlign: 'center',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
          </div>

          {/* System Prompt */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#ffffff',
            }}>
              System Prompt
            </label>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '12px',
              color: '#9ca3af',
            }}>
              Optional: Define the assistant's behavior and personality
            </p>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="You are a helpful assistant."
              maxLength={5000}
              rows={4}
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

          {/* Buttons */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end',
            paddingTop: '8px',
          }}>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              style={{
                padding: '10px 20px',
                backgroundColor: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '500',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !modelId}
              style={{
                padding: '10px 24px',
                backgroundColor: isSubmitting || !modelId ? 'rgba(59, 130, 246, 0.5)' : '#3b82f6',
                border: 'none',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '500',
                cursor: isSubmitting || !modelId ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting && modelId) {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting && modelId) {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                }
              }}
            >
              {isSubmitting ? 'Creating...' : 'Create Session'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationModal;
