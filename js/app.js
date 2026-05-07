/**
 * app.js - Auto-load products, carousel, video support
 */

import {
  getQueryParam,
  copyToClipboard,
  showToast,
  getProductURL
} from './utils.js';

import {
  renderSkeleton,
  renderProduct,
  renderNotFound,
  renderLanding,
  renderQRModal
} from './renderer.js';

const contentEl = document.getElementById('content');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

let productsIndex = null;
let currentProduct = null;
let currentImages = [];

async function loadProductIndex() {
  try {
    const res = await fetch('data/index.json');
    return res.ok ? res.json() : { products: [] };
  } catch (err) {
    console.error('Error:', err);
    return { products: [] };
  }
}

async function loadProduct(productId) {
  try {
    const res = await fetch(`data/${productId}.json`);
    const product = await res.json();
    product.id = productId;
    return product;
  } catch (err) {
    return null;
  }
}

async function loadProductImages(productId) {
  try {
    const res = await fetch(`data/${productId}-images.json`);
    if (res.ok) {
      const manifest = await res.json();
      return manifest.images || [];
    }
  } catch (err) {
    // No manifest, try product JSON
  }
  return [];
}

async function loadProductVideo(productId) {
  try {
    const res = await fetch(`data/${productId}-video.json`);
    if (res.ok) {
      const manifest = await res.json();
      return manifest.video || null;
    }
  } catch (err) {
    // No manifest
  }
  return null;
}

function handleSearch() {
  const value = (searchInput?.value || '').trim().toLowerCase();
  if (!value) {
    showToast('Vui lòng nhập mã sản phẩm');
    return;
  }
  window.location.href = `?id=${encodeURIComponent(value)}`;
}

async function handleShareQR() {
  if (!currentProduct) return;
  const url = getProductURL(currentProduct.id);
  copyToClipboard(url).then(ok => {
    showToast(ok ? '✅ Đã sao chép liên kết!' : '❌ Không thể sao chép');
  });

  document.getElementById('qr-modal')?.remove();
  document.body.insertAdjacentHTML('beforeend', renderQRModal(currentProduct.name, currentProduct.id));

  const modal = document.getElementById('qr-modal');
  if (modal) {
    modal.classList.add('modal-overlay--visible');
  }
  const container = document.getElementById('qr-canvas-container');

  if (typeof qrcode !== 'undefined') {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    container.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 16 });
  }

  document.getElementById('btn-download-qr')?.addEventListener('click', () => {
    const svg = container.querySelector('svg');
    if (svg) {
      const link = document.createElement('a');
      link.href = 'data:image/svg+xml;base64,' + btoa(new XMLSerializer().serializeToString(svg));
      link.download = `Ma_Luu_Tru_${currentProduct.id}.svg`;
      link.click();
      showToast('📥 Đã tải xuống mã QR');
    }
  });

  document.getElementById('btn-close-modal')?.addEventListener('click', () => {
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

function setupCarousel() {
  let currentIndex = 0;
  const totalImages = currentImages.length;
  if (totalImages <= 1) return;

  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const image = document.querySelector('.product-card__image');
  const counter = document.getElementById('image-counter');

  const updateCarousel = () => {
    if (image) {
      image.src = currentImages[currentIndex];
      image.classList.add('loaded');
    }
    if (counter) counter.textContent = `${currentIndex + 1}/${totalImages}`;
  };

  prevBtn?.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + totalImages) % totalImages;
    updateCarousel();
  });

  nextBtn?.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % totalImages;
    updateCarousel();
  });
}

async function displayProduct(productId) {
  contentEl.innerHTML = renderSkeleton();
  const product = await loadProduct(productId);
  if (!product) {
    contentEl.innerHTML = renderNotFound(productId);
    return;
  }

  currentProduct = product;
  currentImages = await loadProductImages(productId);
  if (currentImages.length === 0 && product.images_folder) {
    currentImages = [`${product.images_folder}/01.jpg`];
  }
  product.images = currentImages;

  const video = await loadProductVideo(productId);
  if (video) {
    product.video = video;
    product.video_poster = currentImages[0] || '';
  }

  contentEl.innerHTML = renderProduct(product);
  setupCarousel();
  document.getElementById('btn-share-qr')?.addEventListener('click', handleShareQR);
}

function bindGlobalEvents() {
  searchBtn?.addEventListener('click', handleSearch);
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('qr-modal');
      if (modal) {
        modal.classList.remove('modal-overlay--visible');
        setTimeout(() => modal.remove(), 300);
      }
    }
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    }
  });
}

async function displayLanding(productIds) {
  const tags = productIds.map(id => `<a href="?id=${id}" class="landing-state__tag">${id}</a>`).join('');
  const html = `
    <div class="landing-state">
      <span class="landing-state__icon">🏺</span>
      <h2 class="landing-state__title">Hệ Thống Lưu Trữ Hiện Vật Gốm</h2>
      <p class="landing-state__message">Tra cứu sản phẩm bằng mã trong thanh tìm kiếm phía trên.</p>
      ${productIds.length ? `<p style="font-size:12px;color:var(--text-muted);margin-bottom:12px">Sản Phẩm Có Sẵn:</p><div class="landing-state__examples">${tags}</div>` : ''}
    </div>
  `;
  contentEl.innerHTML = html;
}

async function init() {
  bindGlobalEvents();
  const productId = getQueryParam('id');
  productsIndex = await loadProductIndex();
  const products = productsIndex.products || [];

  if (!productId) {
    displayLanding(products);
  } else {
    displayProduct(productId.toLowerCase());
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
