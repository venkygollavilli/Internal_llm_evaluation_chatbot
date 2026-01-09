// frontend/src/components/session/ConfigurationModal.tsx
import { useState } from "react";
import { useModels } from "../../hooks/useModels";
import { createSession } from "../../services/sessionService";

interface Props {
  onSubmit: () => void;
  onClose: () => void;
}

const ConfigurationModal = ({ onSubmit, onClose }: Props) => {
  const { models, isLoading, error: modelsError } = useModels();
  const [title, setTitle] = useState("");
  const [modelId, setModelId] = useState<number | "">("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setError(null);

    // Client-side validation
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await createSession({
        model_id: Number(modelId),
        title: title.trim() || undefined,
        configuration: {
          temperature,
          max_tokens: maxTokens,
          top_p: 0.9,
          frequency_penalty: 0.0,
          presence_penalty: 0.0,
          system_prompt: systemPrompt.trim() || "",
        },
      });
      onSubmit();
    } catch (error: any) {
      const errorMessage = error.message || error.response?.data?.detail || "Failed to create session";
      setError(errorMessage);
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
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <h3>Create New Session</h3>

        {(error || modelsError) && (
          <div style={{ 
            color: 'red', 
            backgroundColor: '#ffebee',
            padding: '10px',
            borderRadius: '4px',
            marginBottom: '15px'
          }}>
            {error || modelsError}
          </div>
        )}

        <div style={{ marginBottom: '10px' }}>
          <label>Session Title (optional):</label>
          <br />
          <input
            placeholder="My Evaluation Session"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            maxLength={255}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>Model:</label>
          <br />
          {isLoading ? (
            <p>Loading models...</p>
          ) : models.length === 0 ? (
            <p style={{ color: 'red' }}>No models available. Please contact an administrator.</p>
          ) : (
            <select
              value={modelId}
              onChange={(e) => {
                setModelId(e.target.value ? Number(e.target.value) : "");
                if (error) setError(null);
              }}
              required
              style={{ width: '100%', padding: '5px' }}
              disabled={isSubmitting}
            >
              <option value="">Select a model</option>
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} {model.description && `- ${model.description}`}
                </option>
              ))}
            </select>
          )}
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>Temperature:</label>
          <br />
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
                if (error) setError(null);
              }
            }}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>Max Tokens:</label>
          <br />
          <input
            type="number"
            min="1"
            max={100000}
            value={maxTokens}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (!isNaN(value) && value >= 1 && value <= 100000) {
                setMaxTokens(value);
                if (error) setError(null);
              }
            }}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>System Prompt (optional):</label>
          <br />
          <textarea
            value={systemPrompt}
            onChange={(e) => {
              setSystemPrompt(e.target.value);
              if (error) setError(null);
            }}
            placeholder="You are a helpful assistant."
            maxLength={5000}
            style={{ width: '100%', padding: '5px' }}
            rows={3}
            disabled={isSubmitting}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleSubmit} disabled={isSubmitting || !modelId}>
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationModal;