// frontend/src/utils/sanitize.ts
/**
 * Input sanitization utilities for security
 * Prevents XSS attacks by sanitizing user input
 */

/**
 * Sanitize string input by removing potentially dangerous characters
 * @param input - String to sanitize
 * @returns Sanitized string
 */
export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') {
    return '';
  }

  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');

  // Remove script tags and event handlers
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove javascript: protocol
  sanitized = sanitized.replace(/javascript:/gi, '');

  // Remove data: protocol (can be used for XSS)
  sanitized = sanitized.replace(/data:/gi, '');

  // Remove vbscript: protocol
  sanitized = sanitized.replace(/vbscript:/gi, '');

  // Remove on* event handlers
  sanitized = sanitized.replace(/on\w+\s*=/gi, '');

  // Trim whitespace
  sanitized = sanitized.trim();

  return sanitized;
};

/**
 * Sanitize text input for display (allows basic formatting)
 * @param input - Text to sanitize
 * @returns Sanitized text
 */
export const sanitizeText = (input: string): string => {
  return sanitizeString(input);
};

/**
 * Sanitize URL input
 * @param url - URL to sanitize
 * @returns Sanitized URL or empty string if invalid
 */
export const sanitizeUrl = (url: string): string => {
  if (typeof url !== 'string') {
    return '';
  }

  const sanitized = sanitizeString(url);

  // Basic URL validation
  try {
    const urlObj = new URL(sanitized);
    // Only allow http and https protocols
    if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
      return sanitized;
    }
    return '';
  } catch {
    // If URL parsing fails, return empty string
    return '';
  }
};

/**
 * Sanitize email input
 * @param email - Email to sanitize
 * @returns Sanitized email
 */
export const sanitizeEmail = (email: string): string => {
  if (typeof email !== 'string') {
    return '';
  }

  // Remove all HTML and scripts
  let sanitized = sanitizeString(email);

  // Convert to lowercase
  sanitized = sanitized.toLowerCase();

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(sanitized)) {
    return '';
  }

  return sanitized;
};

/**
 * Sanitize username input
 * @param username - Username to sanitize
 * @returns Sanitized username
 */
export const sanitizeUsername = (username: string): string => {
  if (typeof username !== 'string') {
    return '';
  }

  // Remove HTML and scripts
  let sanitized = sanitizeString(username);

  // Remove special characters, keep only alphanumeric, underscore, and hyphen
  sanitized = sanitized.replace(/[^a-zA-Z0-9_-]/g, '');

  // Trim and limit length
  sanitized = sanitized.trim().substring(0, 100);

  return sanitized;
};
