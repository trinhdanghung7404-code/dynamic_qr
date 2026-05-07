/**
 * utils.js - Utility functions
 * Reusable helper functions for the QR Product Viewer
 */

/**
 * Parse query parameters from URL
 * @returns {Object} Key-value pairs of query parameters
 */
export function parseQuery() {
  const params = new URLSearchParams(window.location.search);
  const result = {};
  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  return result;
}

/**
 * Get a specific query parameter
 * @param {string} key - Parameter name
 * @returns {string|null}
 */
export function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

/**
 * Fetch product data from local JSON
 * @param {string} path - Path to JSON file
 * @returns {Promise<Object>} Product data
 */
export async function fetchProductData(path = 'data/products.json') {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to load product data`);
    }
    return await response.json();
  } catch (error) {
    console.error('[fetchProductData]', error);
    throw error;
  }
}

/**
 * Find a product by ID (case-insensitive)
 * @param {Object} data - All product data
 * @param {string} id - Product ID
 * @returns {Object|null} Product object or null
 */
export function findProduct(data, id) {
  if (!data || !id) return null;
  const key = Object.keys(data).find(
    k => k.toUpperCase() === id.toUpperCase()
  );
  return key ? { ...data[key], id: key } : null;
}

/**
 * Format date string to locale
 * @param {string} dateStr - ISO date string
 * @returns {string}
 */
export function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Get status badge class
 * @param {string} status
 * @returns {string}
 */
export function getStatusClass(status) {
  const map = {
    'available': 'product-card__badge--available',
    'limited': 'product-card__badge--limited',
    'sold out': 'product-card__badge--sold-out',
  };
  return map[(status || '').toLowerCase()] || 'product-card__badge--available';
}

/**
 * Copy text to clipboard
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
}

/**
 * Show toast notification
 * @param {string} message
 * @param {number} duration - ms
 */
export function showToast(message, duration = 2500) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('toast--visible');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('toast--visible');
  }, duration);
}

/**
 * Build the full product URL
 * @param {string} id - Product ID
 * @returns {string}
 */
export function getProductURL(id) {
  const base = window.location.origin + window.location.pathname;
  return `${base}?id=${id}`;
}

/**
 * Debounce function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
