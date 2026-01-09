// frontend/src/components/admin/AddModel.tsx
import React, { useState } from 'react';
import { createModel} from '../../services/adminService';

const AddModel = () => {
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'active' | 'taken_down'>('active');
  const [provider, setProvider] = useState<'groq' | 'azure' | 'mock'>('groq');
  const [maxTokensLimit, setMaxTokensLimit] = useState(4096);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    // Base URL validation - only required for azure provider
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
      // For Groq, base_url is optional (not actually used)
      // Set a placeholder if empty
      if (!baseUrl || !baseUrl.trim()) {
        setBaseUrl('groq://api.groq.com'); // Placeholder
      }
    }
    if (maxTokensLimit < 1 || maxTokensLimit > 100000) {
      return 'Max tokens limit must be between 1 and 100000';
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
      await createModel({
        name,
        model_identifier: identifier,
        base_url: baseUrl || (provider === 'groq' ? 'groq://api.groq.com' : ''),
        description,
        status,
        provider,
        max_tokens_limit: maxTokensLimit,
      });
      setMessage({ type: 'success', text: 'Model added successfully!' });
      // Reset form
      setName('');
      setIdentifier('');
      setBaseUrl('');
      setDescription('');
      setStatus('active');
      setProvider('groq');
      setMaxTokensLimit(4096);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || error.response?.data?.detail || 'Failed to add model'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h3>Add New LLM Model</h3>
      {message && (
        <p style={{ color: message.type === 'success' ? 'green' : 'red' }}>
          {message.text}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>Model Name:</label>
          <br />
          <input
            type="text"
            placeholder="e.g., Llama 2 70B"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (message) setMessage(null);
            }}
            required
            maxLength={100}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Model Identifier:</label>
          <br />
          <input
            type="text"
            placeholder={provider === 'groq' ? 'e.g., llama3-70b-8192, mixtral-8x7b-32768' : 'e.g., llama-2-70b'}
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (message) setMessage(null);
            }}
            required
            maxLength={200}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
          {provider === 'groq' && (
            <small style={{ color: '#666' }}>
              Popular models: llama3-70b-8192, mixtral-8x7b-32768, gemma-7b-it
            </small>
          )}
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Provider:</label>
          <br />
          <select
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value as 'groq' | 'azure' | 'mock');
              if (message) setMessage(null);
              // Clear base URL when switching to Groq
              if (e.target.value === 'groq') {
                setBaseUrl('');
              }
            }}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          >
            <option value="groq">Groq (for testing)</option>
            <option value="azure">Azure vLLM</option>
            <option value="mock">Mock (testing only)</option>
          </select>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Base URL {provider === 'azure' && '(required)'} {provider === 'groq' && '(optional - not used)'}:</label>
          <br />
          <input
            type="url"
            placeholder={provider === 'groq' ? 'Not required for Groq' : 'e.g., https://vllm-llama2.azure.com/v1'}
            value={baseUrl}
            onChange={(e) => {
              setBaseUrl(e.target.value);
              if (message) setMessage(null);
            }}
            required={provider === 'azure'}
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting || provider === 'groq'}
          />
          {provider === 'groq' && (
            <small style={{ color: '#666' }}>
              Groq uses its own API endpoint. Base URL is not required.
            </small>
          )}
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Description:</label>
          <br />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', padding: '5px' }}
            rows={3}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Status:</label>
          <br />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'active' | 'taken_down')}
            style={{ width: '100%', padding: '5px' }}
          >
            <option value="active">Active</option>
            <option value="taken_down">Taken Down</option>
          </select>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Max Tokens Limit:</label>
          <br />
          <input
            type="number"
            value={maxTokensLimit}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (!isNaN(value) && value >= 1 && value <= 100000) {
                setMaxTokensLimit(value);
                if (message) setMessage(null);
              }
            }}
            min={1}
            max={100000}
            required
            style={{ width: '100%', padding: '5px' }}
            disabled={isSubmitting}
          />
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Model'}
        </button>
      </form>
    </div>
  );
};

export default AddModel;