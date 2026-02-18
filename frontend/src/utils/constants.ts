// frontend/src/utils/constants.ts
/**
 * Application-wide constants
 */

// API Configuration
export const API_TIMEOUT = 30000; // 30 seconds

// Validation Limits
export const VALIDATION_LIMITS = {
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 100,
  PASSWORD_MIN_LENGTH: 5,
  PASSWORD_MAX_LENGTH: 128,
  EMAIL_MAX_LENGTH: 255,
  TITLE_MAX_LENGTH: 255,
  MESSAGE_MAX_LENGTH: 10000,
  COMMENT_MAX_LENGTH: 1000,
  SYSTEM_PROMPT_MAX_LENGTH: 5000,
  DESCRIPTION_MAX_LENGTH: 1000,
} as const;

// Model Configuration Limits
export const MODEL_CONFIG_LIMITS = {
  TEMPERATURE_MIN: 0,
  TEMPERATURE_MAX: 2,
  TOP_P_MIN: 0,
  TOP_P_MAX: 1,
  MAX_TOKENS_MIN: 1,
  MAX_TOKENS_MAX: 100000,
  FREQUENCY_PENALTY_MIN: -2,
  FREQUENCY_PENALTY_MAX: 2,
  PRESENCE_PENALTY_MIN: -2,
  PRESENCE_PENALTY_MAX: 2,
} as const;

// Toast Durations (in milliseconds)
export const TOAST_DURATIONS = {
  SUCCESS: 3000,
  ERROR: 7000,
  WARNING: 5000,
  INFO: 4000,
} as const;

// Routes
export const ROUTES = {
  LOGIN: '/',
  DASHBOARD: '/dashboard',
  ADMIN: '/admin',
  CHAT: (sessionId: number | string) => `/chat/${sessionId}`,
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

// Model Status
export const MODEL_STATUS = {
  ACTIVE: 'active',
  TAKEN_DOWN: 'taken_down',
} as const;

// Model Providers
export const MODEL_PROVIDERS = {
  GROQ: 'groq',
  AZURE: 'azure',
  MOCK: 'mock',
} as const;

// Feedback Ratings
export const FEEDBACK_RATINGS = {
  LIKE: 'like',
  DISLIKE: 'dislike',
} as const;
