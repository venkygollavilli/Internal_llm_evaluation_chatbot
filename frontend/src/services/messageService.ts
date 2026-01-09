// src/services/messageService.ts
import api from "./api";
import { Message } from "../types/message";

export class MessageServiceError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'MessageServiceError';
  }
}

// 1️⃣ Get messages for a session
export const getMessages = async (sessionId: number): Promise<Message[]> => {
  try {
    if (!sessionId || sessionId <= 0) {
      throw new MessageServiceError('Invalid session ID');
    }

    const res = await api.get(`/sessions/${sessionId}/messages`);
    return res.data;
  } catch (error: any) {
    if (error instanceof MessageServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to load messages';
      throw new MessageServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new MessageServiceError('Network error. Please check your connection.');
    } else {
      throw new MessageServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

// 2️⃣ Send a new user message
export const sendMessage = async (
  sessionId: number,
  content: string
): Promise<Message> => {
  try {
    if (!sessionId || sessionId <= 0) {
      throw new MessageServiceError('Invalid session ID');
    }
    if (!content || !content.trim()) {
      throw new MessageServiceError('Message content cannot be empty');
    }
    if (content.length > 10000) {
      throw new MessageServiceError('Message is too long (max 10000 characters)');
    }

    const res = await api.post(`/sessions/${sessionId}/messages`, {
      content: content.trim(),
    });
    return res.data;
  } catch (error: any) {
    if (error instanceof MessageServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to send message';
      throw new MessageServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new MessageServiceError('Network error. Please check your connection.');
    } else {
      throw new MessageServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

// 3️⃣ Send feedback (👍 / 👎)
export const sendFeedback = async (
  messageId: number,
  isPositive: boolean,
  comment?: string
) => {
  try {
    if (!messageId || messageId <= 0) {
      throw new MessageServiceError('Invalid message ID');
    }
    if (comment && comment.length > 1000) {
      throw new MessageServiceError('Comment is too long (max 1000 characters)');
    }

    const payload: any = {
      rating: isPositive ? "like" : "dislike",
    };
    if (comment) {
      payload.comment = comment.trim();
    }
    const res = await api.post(`/messages/${messageId}/feedback`, payload);
    return res.data;
  } catch (error: any) {
    if (error instanceof MessageServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to submit feedback';
      throw new MessageServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new MessageServiceError('Network error. Please check your connection.');
    } else {
      throw new MessageServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

// 4️⃣ Update feedback (👍 ↔ 👎 or comment)
export const updateFeedback = async (
  messageId: number,
  isPositive?: boolean,
  comment?: string
) => {
  try {
    if (!messageId || messageId <= 0) {
      throw new MessageServiceError('Invalid message ID');
    }
    if (comment !== undefined && comment.length > 1000) {
      throw new MessageServiceError('Comment is too long (max 1000 characters)');
    }

    const payload: any = {};

    if (isPositive !== undefined) {
      payload.rating = isPositive ? "like" : "dislike";
    }

    if (comment !== undefined) {
      payload.comment = comment.trim();
    }

    const res = await api.put(
      `/messages/${messageId}/feedback`,
      payload
    );

    return res.data;
  } catch (error: any) {
    if (error instanceof MessageServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to update feedback';
      throw new MessageServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new MessageServiceError('Network error. Please check your connection.');
    } else {
      throw new MessageServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

// 5️⃣ Delete feedback (remove like/dislike + comment)
export const deleteFeedback = async (messageId: number) => {
  try {
    if (!messageId || messageId <= 0) {
      throw new MessageServiceError('Invalid message ID');
    }

    const res = await api.delete(
      `/messages/${messageId}/feedback`
    );
    return res.data;
  } catch (error: any) {
    if (error instanceof MessageServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to delete feedback';
      throw new MessageServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new MessageServiceError('Network error. Please check your connection.');
    } else {
      throw new MessageServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

