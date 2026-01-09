// frontend/src/hooks/useModels.ts
import { useState, useEffect } from 'react';
import { getModels } from '../services/modelService';
import { LLMModel } from '../types/model';

export const useModels = () => {
  const [models, setModels] = useState<LLMModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getModels();
        setModels(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load models');
      } finally {
        setIsLoading(false);
      }
    };

    fetchModels();
  }, []);

  return { models, isLoading, error };
};