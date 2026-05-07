/**
 * renderer.js - UI Rendering Module
 * Reusable render functions for product card, states, etc.
 */

import { getStatusClass, formatDate } from './utils.js';

/**
 * Render skeleton loading state
 * @returns {string} HTML string
 */
export function renderSkeleton() {
  return `
    <div class="product-card skeleton" aria-label="Loading...">
      <div class="skeleton__hero"></div>
      <div class="skeleton__body">
        <div class="skeleton__line" style="width:25%;height:10px;margin-bottom:10px"></div>
        <div class="skeleton__line skeleton__line--title"></div>
        <div class="skeleton__line skeleton__line--subtitle"></div>
        <div class="skeleton__line skeleton__line--price"></div>
        <div class="skeleton__block"></div>
        <div class="skeleton__block"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
          <div class="skeleton__line" style="height:60px;margin:0;border-radius:12px"></div>
          <div class="skeleton__line" style="height:60px;margin:0;border-radius:12px"></div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render product card
 * @param {Object} product - Product data with id
 * @returns {string} HTML string
 */
export function renderProduct(product) {
  const statusClass = getStatusClass(product.status);
  const dateFormatted = formatDate(product.updated_at);

  return `
    <article class="product-card" id="product-card" itemscope itemtype="https://schema.org/Product">
      <div class="product-card__hero">
        <img
          class="product-card__image"
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23262640' width='400' height='300'/%3E%3C/svg%3E"
          data-src="${product.image}"
          alt="${product.name}"
          itemprop="image"
          loading="lazy"
        />
        <span class="product-card__badge ${statusClass}">${product.status}</span>
        <span class="product-card__id-tag">🔗 ${product.id}</span>
      </div>

      <div class="product-card__body">
        ${product.category ? `<span class="product-card__category">${product.category}</span>` : ''}
        <h1 class="product-card__name" itemprop="name">${product.name}</h1>
        ${product.origin ? `
          <div class="product-card__origin">
            <span>📍</span>
            <span itemprop="manufacturer">${product.origin}</span>
          </div>
        ` : ''}
        ${product.price ? `<div class="product-card__price" itemprop="offers" itemscope itemtype="https://schema.org/Offer"><span itemprop="price">${product.price}</span></div>` : ''}

        <div class="info-section">
          <div class="info-section__label">📋 Mô tả sản phẩm</div>
          <p class="info-section__text" itemprop="description">${product.description}</p>
        </div>

        <div class="info-section info-section--ai">
          <div class="info-section__label">✨ AI Recommendation</div>
          <p class="info-section__text">${product.recommendation}</p>
        </div>

        <div class="meta-grid">
          <div class="meta-item">
            <div class="meta-item__label">Trạng thái</div>
            <div class="meta-item__value">${product.status}</div>
          </div>
          <div class="meta-item">
            <div class="meta-item__label">Cập nhật</div>
            <div class="meta-item__value">${dateFormatted}</div>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="btn btn--primary" id="btn-copy-link" aria-label="Copy product link">
          📋 Copy Link
        </button>
        <button class="btn btn--secondary" id="btn-show-qr" aria-label="Show QR code">
          📱 QR Code
        </button>
      </div>
    </article>
  `;
}

/**
 * Render error / not found state
 * @param {string} id - The ID that was searched
 * @returns {string} HTML string
 */
export function renderNotFound(id) {
  return `
    <div class="error-state" role="alert">
      <span class="error-state__icon">🔍</span>
      <h2 class="error-state__title">Không tìm thấy sản phẩm</h2>
      <p class="error-state__message">
        Mã QR "<strong>${escapeHTML(id)}</strong>" không tồn tại trong hệ thống.<br>
        Vui lòng kiểm tra lại mã hoặc quét lại QR code.
      </p>
      <a href="./" class="btn btn--primary" style="display:inline-flex;max-width:200px">
        ← Trang chủ
      </a>
    </div>
  `;
}

/**
 * Render landing state (no ID provided)
 * @param {string[]} productIds - Available product IDs
 * @returns {string} HTML string
 */
export function renderLanding(productIds = []) {
  const tags = productIds.map(id =>
    `<a href="?id=${id}" class="landing-state__tag">${id}</a>`
  ).join('');

  return `
    <div class="landing-state">
      <span class="landing-state__icon">📦</span>
      <h2 class="landing-state__title">QR Product Viewer</h2>
      <p class="landing-state__message">
        Quét mã QR hoặc nhập mã sản phẩm vào ô tìm kiếm<br>
        để xem thông tin chi tiết.
      </p>
      ${productIds.length ? `
        <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px">Sản phẩm mẫu:</p>
        <div class="landing-state__examples">${tags}</div>
      ` : ''}
    </div>
  `;
}

/**
 * Render QR modal
 * @param {string} productName
 * @param {string} productId
 * @returns {string} HTML string
 */
export function renderQRModal(productName, productId) {
  return `
    <div class="modal-overlay" id="qr-modal">
      <div class="modal">
        <h3 class="modal__title">${escapeHTML(productName)}</h3>
        <p class="modal__subtitle">Quét QR để xem sản phẩm</p>
        <div class="modal__qr" id="qr-canvas-container"></div>
        <div class="modal__actions">
          <button class="btn btn--primary" id="btn-download-qr">⬇ Tải QR</button>
          <button class="btn btn--secondary" id="btn-close-modal">Đóng</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str
 * @returns {string}
 */
export function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}

/**
 * Lazy load an image element
 * @param {HTMLImageElement} img
 */
export function lazyLoadImage(img) {
  if (!img || !img.dataset.src) return;
  const src = img.dataset.src;
  const loader = new Image();
  loader.onload = () => {
    img.src = src;
    img.classList.add('loaded');
    img.removeAttribute('data-src');
  };
  loader.onerror = () => {
    // Use a gradient placeholder on error
    img.style.background = 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)';
    img.classList.add('loaded');
    img.removeAttribute('data-src');
  };
  loader.src = src;
}
