// frontend/src/types/model.ts
export interface LLMModel {
  id: number;
  name: string;
  description?: string;
  max_tokens_limit: number;
  status?: 'active' | 'taken_down';
}