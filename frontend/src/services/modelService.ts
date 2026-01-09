// frontend/src/services/modelService.ts
import api from './api';
import { LLMModel } from '../types/model';

export const getModels = async (): Promise<LLMModel[]> => {
  const response = await api.get('/models');
  return response.data;
};