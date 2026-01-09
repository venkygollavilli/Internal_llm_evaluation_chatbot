// src/types/message.ts
export interface Message {
  id: number;
  session_id: number;
  role: "user" | "assistant";
  content: string;
  sequence_number: number;
  created_at: string;
  has_feedback?: boolean;
  feedback?: {
    id: number;
    rating: "like" | "dislike";
    comment?: string;
  };
}
