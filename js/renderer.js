/**
 * renderer.js - Module Hiển Thị Giao Diện
 * Các hàm render tái sử dụng cho hồ sơ hiện vật, trạng thái, v.v.
 */

import { getStatusClass, formatDate } from './utils.js';

/**
 * Render trạng thái tải (Skeleton)
 * @returns {string} Chuỗi HTML
 */
export function renderSkeleton() {
  return `
    <div class="product-card skeleton" aria-label="Đang tải...">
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
 * Render hồ sơ hiện vật
 * @param {Object} product - Dữ liệu hiện vật với ID
 * @returns {string} Chuỗi HTML
 */
export function renderProduct(product) {
  const statusClass = getStatusClass(product.status);
  const dateFormatted = formatDate(product.updated_at);

  return `
    <article class="product-card" id="product-card" itemscope itemtype="https://schema.org/Product">
      <div class="product-card__hero">
        <img
          class="product-card__image"
          src="${product.images && product.images[0] ? product.images[0] : 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 400 300%27%3E%3Crect fill=%27%234A3728%27 width=%27400%27 height=%27300%27/%3E%3C/svg%3E'}"
          alt="${product.name}"
          itemprop="image"
        />
        <span class="product-card__badge ${statusClass}">${product.status}</span>
        <span class="product-card__id-tag">📑 ${product.id}</span>
        ${product.images && product.images.length > 1 ? `
          <button class="carousel-btn carousel-btn--prev" id="carousel-prev" aria-label="Ảnh trước">‹</button>
          <button class="carousel-btn carousel-btn--next" id="carousel-next" aria-label="Ảnh sau">›</button>
          <div class="image-counter" id="image-counter">1/${product.images.length}</div>
        ` : ''}
      </div>

      <div class="product-card__body">
        ${product.category ? `<span class="product-card__category">${product.category}</span>` : ''}
        <h1 class="product-card__name" itemprop="name">${product.name}</h1>
        ${product.origin ? `
          <div class="product-card__origin">
            <span>🏘️</span>
            <span itemprop="manufacturer">${product.origin}</span>
          </div>
        ` : ''}
        ${product.price ? `<div class="product-card__price" itemprop="offers" itemscope itemtype="https://schema.org/Offer"><span itemprop="price">${product.price}</span></div>` : ''}

        <div class="info-section">
          <div class="info-section__label">📖 Thông Tin Chi Tiết Tác Phẩm</div>
          <p class="info-section__text" itemprop="description">${product.description}</p>
        </div>

        <div class="info-section info-section--expert">
          <div class="info-section__label">💡 Nhận Định Chuyên Môn</div>
          <p class="info-section__text">${product.recommendation}</p>
        </div>

        <div class="meta-grid">
          <div class="meta-item">
            <div class="meta-item__label">Tình Trạng Hiện Vật</div>
            <div class="meta-item__value">${product.status}</div>
          </div>
          <div class="meta-item">
            <div class="meta-item__label">Cập Nhật Lúc</div>
            <div class="meta-item__value">${dateFormatted}</div>
          </div>
        </div>

        ${product.video ? `
          <div class="video-section">
            <div class="video-section__label">🎬 Tư Liệu Trưng Bày</div>
            <video class="video-section__player" controls poster="${product.video_poster || ''}">
              <source src="${product.video}" type="video/mp4">
              Trình duyệt của bạn không hỗ trợ video HTML5.
            </video>
          </div>
        ` : ''}
      </div>

      <div class="actions">
        <button class="btn btn--primary" id="btn-share-qr" aria-label="Chia sẻ hồ sơ hiện vật">
          📋 Chia Sẻ Hồ Sơ
        </button>
      </div>
    </article>
  `;
}

/**
 * Render trạng thái lỗi / không tìm thấy
 * @param {string} id - ID được tìm kiếm
 * @returns {string} Chuỗi HTML
 */
export function renderNotFound(id) {
  return `
    <div class="error-state" role="alert">
      <span class="error-state__icon">🔍</span>
      <h2 class="error-state__title">Không Tìm Thấy Hiện Vật</h2>
      <p class="error-state__message">
        Mã lưu trữ "<strong>${escapeHTML(id)}</strong>" không tồn tại trong hệ thống.<br>
        Vui lòng kiểm tra lại mã hoặc quét lại mã QR.
      </p>
      <a href="./" class="btn btn--primary" style="display:inline-flex;max-width:200px">
        ← Trở Về Trang Chủ
      </a>
    </div>
  `;
}

/**
 * Render trang chủ (không có ID)
 * @param {string[]} productIds - Các ID hiện vật có sẵn
 * @returns {string} Chuỗi HTML
 */
export function renderLanding(productIds = []) {
  const tags = productIds.map(id =>
    `<a href="?id=${id}" class="landing-state__tag">${id}</a>`
  ).join('');

  return `
    <div class="landing-state">
      <span class="landing-state__icon">🏺</span>
      <h2 class="landing-state__title">Hệ Thống Lưu Trữ Hiện Vật Gốm</h2>
      <p class="landing-state__message">
        Tra cứu thông tin chi tiết tác phẩm bằng cách nhập<br>
        mã lưu trữ vào thanh tìm kiếm phía trên.
      </p>
      ${productIds.length ? `
        <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px">Hiện Vật Mẫu:</p>
        <div class="landing-state__examples">${tags}</div>
      ` : ''}
    </div>
  `;
}

/**
 * Render modal mã lưu trữ
 * @param {string} productName - Tên tác phẩm
 * @param {string} productId - ID tác phẩm
 * @returns {string} Chuỗi HTML
 */
export function renderQRModal(productName, productId) {
  return `
    <div class="modal-overlay" id="qr-modal">
      <div class="modal">
        <h3 class="modal__title">${escapeHTML(productName)}</h3>
        <p class="modal__subtitle">Mã Tra Cứu Hiện Vật</p>
        <div class="modal__qr" id="qr-canvas-container"></div>
        <div class="modal__actions">
          <button class="btn btn--primary" id="btn-download-qr">⬇️ Tải Xuống</button>
          <button class="btn btn--secondary" id="btn-close-modal">Đóng</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Tránh XSS bằng cách escape HTML
 * @param {string} str
 * @returns {string}
 */
export function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}

/**
 * Lazy load hình ảnh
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
    // Sử dụng nền gradient khi hình ảnh không tải được
    img.style.background = 'linear-gradient(135deg, #8B6F47 0%, #C19A5C 100%)';
    img.classList.add('loaded');
    img.removeAttribute('data-src');
  };
  loader.src = src;
}
