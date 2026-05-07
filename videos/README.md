# Tư Liệu Video - Hệ Thống Lưu Trữ Hiện Vật Gốm

Thư mục này chứa các file video tư liệu cho từng hiện vật.

## Cách Thêm Video

1. **Đặt file video vào thư mục này**
   - Định dạng hỗ trợ: MP4, WebM, OGG
   - Tên file: `sp{ID}-demo.mp4` (ví dụ: `sp001-demo.mp4`)

2. **Cập nhật `data/products.json`**
   ```json
   {
     "SP001": {
       "name": "Tên Sản Phẩm",
       "image": "images/sp001.jpg",
       "video": "videos/sp001-demo.mp4",
       "video_poster": "images/sp001.jpg",
       ...
     }
   }
   ```

3. **Các trường video**
   - `video`: Đường dẫn đến file video (bắt buộc)
   - `video_poster`: Hình ảnh nền video (tùy chọn)

## Yêu Cầu Kỹ Thuật

- **Kích thước**: Tối đa 100MB (khuyên dùng 20-50MB)
- **Độ phân giải**: 1280x720p hoặc cao hơn
- **Bitrate**: 2-5 Mbps
- **Định dạng**: MP4 (H.264 codec)

## Ví Dụ Tạo Video

### Từ hình ảnh (FFmpeg):
```bash
ffmpeg -framerate 30 -i "image.jpg" -c:v libx264 -pix_fmt yuv420p -t 5 sp001-demo.mp4
```

### Từ màn hình ghi hình:
Sử dụng OBS Studio hoặc các tool khác để quay video và export thành MP4.

---

**Ghi chú**: Video sẽ hiển thị tự động trong card sản phẩm nếu được cấu hình trong JSON.
