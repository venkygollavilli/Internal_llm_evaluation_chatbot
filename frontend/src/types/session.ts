// frontend/src/types/session.ts

export interface SessionConfiguration {
  temperature: number;
  top_p: number;
  max_tokens: number;
  frequency_penalty: number;
  presence_penalty: number;
  system_prompt: string;
}

export interface Session {
  id: number;
  title: string | null;
  created_at: string;
  updated_at?: string;
  message_count?: number;
  model_id?: number;
  is_active?: boolean;
  last_message?: {
    content: string;
    created_at: string;
    role: "user" | "assistant";
  };
}

export interface CreateSessionPayload {
  model_id: number;
  title?: string;
  configuration: SessionConfiguration;
}
