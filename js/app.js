/**
 * app.js - Main Application Entry Point
 * Orchestrates data loading, rendering, and user interactions
 */

import {
  getQueryParam,
  fetchProductData,
  findProduct,
  copyToClipboard,
  showToast,
  getProductURL,
  debounce
} from './utils.js';

import {
  renderSkeleton,
  renderProduct,
  renderNotFound,
  renderLanding,
  renderQRModal,
  lazyLoadImage
} from './renderer.js';

// ---------- DOM References ----------
const contentEl = document.getElementById('content');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const themeToggle = document.getElementById('theme-toggle');

// ---------- State ----------
let productsData = null;
let currentProduct = null;

// ---------- Theme Management ----------
function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  if (themeToggle) {
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  }
}

// ---------- Search ----------
function handleSearch() {
  const value = (searchInput?.value || '').trim().toUpperCase();
  if (!value) {
    showToast('Vui lòng nhập mã sản phẩm');
    return;
  }
  window.location.href = `?id=${encodeURIComponent(value)}`;
}

// ---------- Copy Link ----------
function handleCopyLink() {
  if (!currentProduct) return;
  const url = getProductURL(currentProduct.id);
  copyToClipboard(url).then(ok => {
    showToast(ok ? '✅ Đã copy link!' : '❌ Không thể copy');
  });
}

// ---------- QR Code ----------
async function handleShowQR() {
  if (!currentProduct) return;

  const url = getProductURL(currentProduct.id);

  // Remove existing modal
  document.getElementById('qr-modal')?.remove();

  // Insert modal HTML
  document.body.insertAdjacentHTML('beforeend',
    renderQRModal(currentProduct.name, currentProduct.id)
  );

  const modal = document.getElementById('qr-modal');
  const container = document.getElementById('qr-canvas-container');

  // Generate QR using qrcode-generator library (loaded via CDN, lightweight ~10KB)
  if (typeof qrcode !== 'undefined') {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    container.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 0 });
  } else {
    // Fallback: use free QR API
    const img = document.createElement('img');
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
    img.alt = `QR Code for ${currentProduct.id}`;
    img.width = 200;
    img.height = 200;
    container.appendChild(img);
  }

  // Show modal with animation
  requestAnimationFrame(() => modal.classList.add('modal-overlay--visible'));

  // Close handlers
  document.getElementById('btn-close-modal').addEventListener('click', () => {
    modal.classList.remove('modal-overlay--visible');
    setTimeout(() => modal.remove(), 300);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('modal-overlay--visible');
      setTimeout(() => modal.remove(), 300);
    }
  });

  // Download QR handler
  document.getElementById('btn-download-qr').addEventListener('click', () => {
    downloadQR(container, currentProduct.id);
  });
}

/**
 * Download QR code as PNG
 */
function downloadQR(container, productId) {
  const svg = container.querySelector('svg');
  const img = container.querySelector('img');

  if (svg) {
    // Convert SVG to PNG via canvas
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    const imgEl = new Image();
    imgEl.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 400, 400);
      ctx.drawImage(imgEl, 0, 0, 400, 400);
      triggerDownload(canvas.toDataURL('image/png'), `QR_${productId}.png`);
    };
    imgEl.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  } else if (img) {
    // Direct download for API-generated image
    triggerDownload(img.src, `QR_${productId}.png`);
  }
  showToast('⬇ Đang tải QR...');
}

function triggerDownload(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ---------- Event Binding ----------
function bindGlobalEvents() {
  // Theme toggle
  themeToggle?.addEventListener('click', toggleTheme);

  // Search
  searchBtn?.addEventListener('click', handleSearch);
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Escape closes modal
    if (e.key === 'Escape') {
      const modal = document.getElementById('qr-modal');
      if (modal) {
        modal.classList.remove('modal-overlay--visible');
        setTimeout(() => modal.remove(), 300);
      }
    }
    // "/" focuses search
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    }
  });
}

function bindProductEvents() {
  document.getElementById('btn-copy-link')?.addEventListener('click', handleCopyLink);
  document.getElementById('btn-show-qr')?.addEventListener('click', handleShowQR);

  // Lazy load hero image
  const img = document.querySelector('.product-card__image[data-src]');
  if (img) lazyLoadImage(img);
}

// ---------- Main ----------
async function init() {
  initTheme();
  bindGlobalEvents();

  const productId = getQueryParam('id');

  // If no ID, show skeleton briefly then landing
  if (!productId) {
    contentEl.innerHTML = renderSkeleton();
    try {
      productsData = await fetchProductData();
      const ids = Object.keys(productsData);
      // Small delay for smooth skeleton → landing transition
      setTimeout(() => {
        contentEl.innerHTML = renderLanding(ids);
      }, 400);
    } catch {
      contentEl.innerHTML = renderLanding([]);
    }
    return;
  }

  // Pre-fill search input
  if (searchInput) searchInput.value = productId;

  // Show skeleton loading
  contentEl.innerHTML = renderSkeleton();

  try {
    // Fetch data
    productsData = await fetchProductData();

    // Find product
    currentProduct = findProduct(productsData, productId);

    // Simulate minimum loading time for smooth UX
    await new Promise(resolve => setTimeout(resolve, 400));

    if (currentProduct) {
      // Update page title
      document.title = `${currentProduct.name} | QR Product Viewer`;

      // Update meta description
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.content = currentProduct.description;

      // Render product
      contentEl.innerHTML = renderProduct(currentProduct);
      bindProductEvents();
    } else {
      contentEl.innerHTML = renderNotFound(productId);
    }
  } catch (error) {
    console.error('[init]', error);
    contentEl.innerHTML = `
      <div class="error-state">
        <span class="error-state__icon">⚠️</span>
        <h2 class="error-state__title">Lỗi tải dữ liệu</h2>
        <p class="error-state__message">${error.message}</p>
        <button class="btn btn--primary" onclick="location.reload()" style="display:inline-flex;max-width:200px">
          🔄 Thử lại
        </button>
      </div>
    `;
  }
}

// ---------- Bootstrap ----------
document.addEventListener('DOMContentLoaded', init);
