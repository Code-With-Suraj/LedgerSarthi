/**
 * utils.js
 * API Client, Formatters, Toast Notifications, and Shared Helper Utilities
 */

// Global API Base URL - Paste your Google Apps Script Web App URL here
const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbwhQOassYUy_Q9nizhEvwtyXzCAjGc1x8jn7OZKJocomnPw1n7-uqnTVTe_xNxkd4Ro/exec'; 

let clientIpAddress = '';

// Prefetch IP Address on load (Fail silently if blocked)
fetch('https://api.ipify.org?format=json')
  .then(res => res.json())
  .then(data => { clientIpAddress = data.ip; })
  .catch(() => { clientIpAddress = 'Unknown'; });

/**
 * REST API Wrapper Client
 */
class API {
  static async request(action, payload = {}) {
    if (!API_BASE_URL || API_BASE_URL.includes('AKfycbyv4xPplnLp7T_pB5B9QW-cUpG8Y79D-wRk643O2P1p_gYV9A_5JjNf')) {
      console.warn('API Base URL is not configured. Please deploy Apps Script and update API_BASE_URL in utils.js.');
    }

    const token = localStorage.getItem('vlms_session_token');
    
    // Build request payload
    const body = {
      action: action,
      token: token || '',
      clientIp: clientIpAddress,
      clientUserAgent: navigator.userAgent,
      ...payload
    };

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8' // Standard for avoiding preflight in GAS web apps
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const json = await response.json();
      
      // Auto session expiry handling
      if (json.success === false && json.code === 'SESSION_EXPIRED') {
        Toast.show('Session expired. Redirecting to login...', 'warning');
        localStorage.clear();
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      }

      return json;
    } catch (error) {
      console.error(`API Error on action [${action}]:`, error);
      Toast.show(`Connection failed: ${error.message}`, 'error');
      return { success: false, message: error.message };
    }
  }
}

/**
 * Toast Notification System
 */
class Toast {
  static show(message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Choose appropriate SVG icon based on toast type
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"></path></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"></path></svg>`;
    } else if (type === 'warning') {
      iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
    } else {
      iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <span class="toast-message">${message}</span>
      <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // Auto remove
    const timer = setTimeout(() => {
      toast.style.animation = 'toastSlideIn 0.3s reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);

    // Close button event
    toast.querySelector('.toast-close').addEventListener('click', () => {
      clearTimeout(timer);
      toast.remove();
    });
  }
}

/**
 * Formatting Helpers
 */
const Format = {
  date(dateVal) {
    if (!dateVal) return '-';
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return dateVal;
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    
    return `${dayName}, ${day} ${monthName} ${year} ${hours}:${minutes} ${ampm}`;
  },

  fileSize(bytes) {
    if (bytes === 0 || !bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  month(monthNum) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[parseInt(monthNum) - 1] || 'Unknown';
  }
};

/**
 * XSS Input Sanitization
 */
function sanitizeInput(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/[&<>"']/g, function(match) {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;'
    };
    return entities[match];
  });
}

/**
 * Debounce utility to prevent performance degradation
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Skeleton Screen Loaders
 */
class Skeleton {
  static createCardSkeleton() {
    return `
      <div class="glass-card skeleton-pulse">
        <div class="skeleton-title skeleton-pulse" style="width: 60%"></div>
        <div class="skeleton-text skeleton-pulse" style="width: 80%"></div>
        <div class="skeleton-text skeleton-pulse" style="width: 40%"></div>
      </div>
    `;
  }

  static createTableSkeleton(cols = 4, rows = 5) {
    let headerRowHtml = '';
    for (let c = 0; c < cols; c++) {
      headerRowHtml += `<th><div class="skeleton-text skeleton-pulse" style="width: 70%; margin-bottom: 0;"></div></th>`;
    }
    
    let bodyRowsHtml = '';
    for (let r = 0; r < rows; r++) {
      bodyRowsHtml += '<tr>';
      for (let c = 0; c < cols; c++) {
        bodyRowsHtml += `<td><div class="skeleton-text skeleton-pulse" style="width: ${50 + Math.random() * 40}%; margin-bottom: 0;"></div></td>`;
      }
      bodyRowsHtml += '</tr>';
    }

    return `
      <div class="table-container">
        <table class="data-table">
          <thead><tr>${headerRowHtml}</tr></thead>
          <tbody>${bodyRowsHtml}</tbody>
        </table>
      </div>
    `;
  }
}

/**
 * Keyboard Shortcuts Manager
 */
class KeyboardShortcuts {
  constructor() {
    this.shortcuts = {};
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  register(keyCombo, handler) {
    this.shortcuts[keyCombo.toLowerCase()] = handler;
  }

  handleKeyDown(e) {
    let combo = [];
    if (e.ctrlKey) combo.push('ctrl');
    if (e.shiftKey) combo.push('shift');
    if (e.altKey) combo.push('alt');
    combo.push(e.key.toLowerCase());

    const comboStr = combo.join('+');
    if (this.shortcuts[comboStr]) {
      e.preventDefault();
      this.shortcuts[comboStr]();
    }
  }
}
const Keyboard = new KeyboardShortcuts();
