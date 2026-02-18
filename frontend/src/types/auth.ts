// frontend/src/types/auth.ts
export interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  username: string;
  role: 'admin' | 'user';
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  created_at?: string;
  last_login?: string | null;
}