# Dynamic QR Product Viewer

> Hệ thống xem thông tin sản phẩm qua mã QR — chạy hoàn toàn FREE trên GitHub Pages.

**Live demo:** `https://your-username.github.io/qr-product-viewer/?id=SP001`

---

## 🗂 Cấu trúc thư mục

```
qr-product-viewer/
├── index.html              # Trang chính (1 UI duy nhất)
├── .nojekyll               # Tắt Jekyll processing của GitHub
├── css/
│   └── style.css           # Toàn bộ design system
├── js/
│   ├── app.js              # Entry point, orchestrator
│   ├── renderer.js         # Reusable render functions
│   └── utils.js            # parseQuery, fetchProductData, helpers
├── data/
│   └── products.json       # Dữ liệu tất cả sản phẩm
├── images/
│   ├── sp001.jpg
│   └── ...
├── scripts/
│   └── generate-qr.html   # Batch QR generator (mở thẳng trong browser)
└── .github/
    └── workflows/
        └── deploy.yml      # Auto-deploy GitHub Actions
```

---

## 🚀 Chạy Local

```bash
# Cách 1: Python (không cần cài gì thêm)
python -m http.server 8080
# Mở: http://localhost:8080/?id=SP001

# Cách 2: Node.js serve
npx serve .
# Mở: http://localhost:3000/?id=SP001

# Cách 3: VS Code Live Server extension
# Click "Go Live" ở góc dưới phải
```

> ⚠️ **Bắt buộc dùng server** (không mở file:// trực tiếp) vì dùng ES Modules và fetch JSON.

---

## 📦 Deploy GitHub Pages

### Bước 1: Tạo repository

```bash
# Khởi tạo git
git init
git add .
git commit -m "feat: initial QR Product Viewer"

# Tạo repo trên GitHub (hoặc qua github.com)
gh repo create qr-product-viewer --public
git remote add origin https://github.com/YOUR_USERNAME/qr-product-viewer.git
git branch -M main
git push -u origin main
```

### Bước 2: Bật GitHub Pages

1. Vào **Settings** → **Pages**
2. Source: chọn **GitHub Actions**
3. Lần push tiếp theo sẽ tự động deploy

### Bước 3: Truy cập

```
https://YOUR_USERNAME.github.io/qr-product-viewer/?id=SP001
```

---

## ➕ Thêm sản phẩm mới

**1. Mở `data/products.json`, thêm entry mới:**

```json
{
  "SP006": {
    "name": "Tên sản phẩm",
    "image": "images/sp006.jpg",
    "description": "Mô tả chi tiết...",
    "recommendation": "Gợi ý sử dụng...",
    "status": "Available",
    "price": "500,000₫",
    "category": "Danh mục",
    "origin": "Nơi sản xuất",
    "updated_at": "2026-05-07"
  }
}
```

**2. Thêm ảnh vào `images/sp006.jpg`**

**3. Tạo QR code:**
- Mở `scripts/generate-qr.html` trong browser
- Nhập Base URL: `https://YOUR_USERNAME.github.io/qr-product-viewer/`
- Nhập ID: `SP006`
- Click **Tạo QR Codes** → **Tải PNG**

**4. Push lên GitHub:**
```bash
git add .
git commit -m "feat: add SP006"
git push
```

GitHub Actions sẽ tự deploy trong ~1 phút.

---

## ⚡ URL Patterns

| URL | Kết quả |
|-----|---------|
| `/?id=SP001` | Hiện sản phẩm SP001 |
| `/?id=sp001` | Case-insensitive, vẫn ra SP001 |
| `/` | Landing page với danh sách mẫu |
| `/?id=XXXXX` | "Product not found" |

---

## 🎯 Status Values

| Value | Hiển thị | Badge màu |
|-------|----------|-----------|
| `Available` | Còn hàng | Xanh lá |
| `Limited` | Hàng giới hạn | Vàng cam |
| `Sold Out` | Hết hàng | Đỏ |

---

## ⌨️ Keyboard Shortcuts

| Phím | Chức năng |
|------|-----------|
| `/` | Focus ô tìm kiếm |
| `Enter` | Tìm kiếm |
| `Esc` | Đóng QR modal |

---

## 🔒 Security Notes

- **Không có backend** → không có attack surface server-side
- **XSS**: Tất cả dynamic content qua `escapeHTML()` trước khi render
- **Content Security**: Chỉ load script từ `jsdelivr.net` (trusted CDN)
- **HTTPS**: GitHub Pages enforce HTTPS tự động
- **No cookies, no tracking**

---

## 🔍 SEO Notes

- `<title>` tự động cập nhật theo sản phẩm
- `<meta description>` cập nhật runtime
- Schema.org `Product` markup trong HTML
- `itemscope / itemprop` trên các field quan trọng
- Semantic HTML: `<header>`, `<main>`, `<article>`, `<footer>`
- `loading="lazy"` cho ảnh

---

## ⚡ Performance Best Practices

| Kỹ thuật | Áp dụng |
|----------|---------|
| Lazy load ảnh | ✅ `data-src` + JS loader |
| Skeleton loading | ✅ Hiển thị trong khi fetch |
| CSS variables | ✅ Zero runtime overhead |
| ES Modules | ✅ Tree-shakeable, no bundler cần |
| Minimal deps | ✅ Chỉ 1 lib: qrcode-generator (10KB) |
| Google Fonts preconnect | ✅ Trong `<head>` |
| No jQuery, no React | ✅ Vanilla JS thuần |

---

## 🔥 Scale lên Firebase sau này

Khi cần scale (nhiều sản phẩm, realtime update, auth):

**1. Thay `fetchProductData()` trong `utils.js`:**

```js
// Thay fetch local JSON bằng Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';

const app = initializeApp({ /* your config */ });
const db = getFirestore(app);

export async function fetchProductData(productId) {
  const snap = await getDoc(doc(db, 'products', productId));
  return snap.exists() ? snap.data() : null;
}
```

**2. Upload ảnh lên Firebase Storage thay `images/` folder**

**3. Giữ nguyên toàn bộ UI/renderer** — không cần thay đổi gì khác

Migration path: `Local JSON` → `Firebase Firestore` → `Cloud Functions` (nếu cần auth)

---

## 📱 QR Generator Tool

Mở `scripts/generate-qr.html` trực tiếp trong browser:
- Nhập Base URL (GitHub Pages URL của bạn)
- Nhập danh sách Product ID
- Download QR PNG cho từng sản phẩm
- In QR dán vào sản phẩm vật lý
