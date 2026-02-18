// frontend/src/services/adminService.ts
import api from './api';

export interface CreateUserData {
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

export interface CreateModelData {
  name: string;
  model_identifier: string;
  base_url: string;
  description?: string;
  status?: 'active' | 'taken_down';
  provider?: 'groq' | 'azure' | 'mock';
  max_tokens_limit?: number;
}

export class AdminServiceError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'AdminServiceError';
  }
}

export const createUser = async (userData: CreateUserData) => {
  try {
    // Input validation
    if (!userData.username || !userData.username.trim()) {
      throw new AdminServiceError('Username is required');
    }
    if (userData.username.length < 3) {
      throw new AdminServiceError('Username must be at least 3 characters long');
    }
    if (!userData.email || !userData.email.trim()) {
      throw new AdminServiceError('Email is required');
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new AdminServiceError('Invalid email format');
    }
    if (!userData.password || userData.password.length < 5) {
      throw new AdminServiceError('Password must be at least 5 characters long');
    }
    if (!['admin', 'user'].includes(userData.role)) {
      throw new AdminServiceError('Invalid role specified');
    }

    const response = await api.post('/admin/users', {
      ...userData,
      username: userData.username.trim(),
      email: userData.email.trim().toLowerCase(),
    });
    return response.data;
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to create user';
      throw new AdminServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new AdminServiceError('Network error. Please check your connection.');
    } else {
      throw new AdminServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

export const getUsers = async () => {
  try {
    const response = await api.get('/admin/users');
    return response.data;
  } catch (error: any) {
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to fetch users';
      throw new AdminServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new AdminServiceError('Network error. Please check your connection.');
    } else {
      throw new AdminServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

export const deleteUser = async (userId: number) => {
  try {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to delete user';
      throw new AdminServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new AdminServiceError('Network error. Please check your connection.');
    } else {
      throw new AdminServiceError(error.message || 'An unexpected error occurred');
    }
  }
};

export const createModel = async (modelData: CreateModelData) => {
  try {
    // Input validation
    if (!modelData.name || !modelData.name.trim()) {
      throw new AdminServiceError('Model name is required');
    }
    if (!modelData.model_identifier || !modelData.model_identifier.trim()) {
      throw new AdminServiceError('Model identifier is required');
    }
    // Base URL validation - only required for azure provider
    if (modelData.provider === 'azure') {
      if (!modelData.base_url || !modelData.base_url.trim()) {
        throw new AdminServiceError('Base URL is required for Azure provider');
      }
      // URL validation for Azure
      try {
        const url = new URL(modelData.base_url.trim());
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new AdminServiceError('Base URL must use http or https protocol');
        }
      } catch (urlError) {
        throw new AdminServiceError('Invalid base URL format');
      }
    } else if (modelData.provider === 'groq') {
      // For Groq, base_url is not used but we'll accept any value or empty string
      // Set a placeholder if empty
      if (!modelData.base_url || !modelData.base_url.trim()) {
        modelData.base_url = 'groq://api.groq.com'; // Placeholder, not actually used
      }
    }
    if (modelData.max_tokens_limit !== undefined && (modelData.max_tokens_limit < 1 || modelData.max_tokens_limit > 100000)) {
      throw new AdminServiceError('Max tokens limit must be between 1 and 100000');
    }
    if (modelData.status && !['active', 'taken_down'].includes(modelData.status)) {
      throw new AdminServiceError('Status must be either "active" or "taken_down"');
    }

    const response = await api.post('/admin/models', {
      ...modelData,
      name: modelData.name.trim(),
      model_identifier: modelData.model_identifier.trim(),
      base_url: modelData.base_url.trim(),
    });
    return response.data;
  } catch (error: any) {
    if (error instanceof AdminServiceError) {
      throw error;
    }
    if (error.response) {
      const errorMessage = error.response.data?.detail || error.response.data?.message || 'Failed to create model';
      throw new AdminServiceError(errorMessage, error.response.status);
    } else if (error.request) {
      throw new AdminServiceError('Network error. Please check your connection.');
    } else {
      throw new AdminServiceError(error.message || 'An unexpected error occurred');
    }
  }
};