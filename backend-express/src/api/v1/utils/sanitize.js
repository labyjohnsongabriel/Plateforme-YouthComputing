// src/api/v1/utils/sanitize.js
import xss from 'xss';

const sanitizeOptions = {
  whiteList: {
    p: ['class', 'style'],
    br: [],
    strong: [],
    em: [],
    u: [],
    h1: ['class'],
    h2: ['class'],
    h3: ['class'],
    h4: ['class'],
    ul: [],
    ol: [],
    li: [],
    a: ['href', 'target', 'rel', 'class'],
    img: ['src', 'alt', 'width', 'height', 'class'],
    blockquote: ['class'],
    pre: ['class'],
    code: ['class'],
    span: ['class', 'style'],
    div: ['class', 'style'],
  },
};

export const sanitizeHtml = (html) => {
  if (!html) return '';
  return xss(html, sanitizeOptions);
};

export const sanitizeObject = (obj) => {
  if (!obj) return obj;
  
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = xss(value.trim());
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
};

export const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};