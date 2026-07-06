/**
 * Sanitizes a string input to protect against Cross-Site Scripting (XSS) attacks.
 * It escapes HTML special characters and strips potential dangerous tags.
 * 
 * @param {string} input The raw user input
 * @returns {string} The sanitized safe string
 */
export function sanitizeString(input) {
  if (typeof input !== 'string') {
    return input || '';
  }

  // 1. Strip HTML tags entirely to prevent injection of elements like <script>, <img>, etc.
  let cleaned = input.replace(/<[^>]*>/gi, '');

  // 2. Escape special characters to HTML entities for safe rendering in case of bypass
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
    '`': '&#x60;'
  };
  
  return cleaned.replace(/[&<>"'/`]/g, (match) => map[match]);
}

/**
 * Recursively sanitizes all string values within an object.
 * Useful for bulk form submissions.
 * 
 * @param {Object} obj The object containing raw fields
 * @returns {Object} The sanitized object
 */
export function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  
  const sanitized = Array.isArray(obj) ? [] : {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const val = obj[key];
      if (typeof val === 'string') {
        sanitized[key] = sanitizeString(val);
      } else if (typeof val === 'object' && val !== null) {
        sanitized[key] = sanitizeObject(val);
      } else {
        sanitized[key] = val;
      }
    }
  }
  return sanitized;
}
