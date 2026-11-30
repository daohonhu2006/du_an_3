# Dự Án 3 — Trang Bio Link Cá Nhân, Kho Tài Liệu Drive & Nhạc Nền

Trang web **Link-in-Bio** tích hợp **Ảnh đại diện & Ảnh nền tùy chỉnh**, **Trình phát bài hát MP3 / Link nhạc**, **Kho Tài Liệu Học Tập (Google Drive)**, **Thêm/Sửa/Xóa trực tiếp trên thẻ** và **Bảng Chỉnh Màu / Kiểu Dáng**, sẵn sàng gắn lên **TikTok, Facebook, Zalo, Instagram, YouTube**.

---

## Tính năng chính
1. **Ảnh đại diện & Ảnh nền (`📷` trên Avatar / `🎨 Màu & Nền`)**:
   - Bấm **`📷`** ngay trên vòng Avatar (hoặc **`🎨 Màu & Nền`**) để tải ảnh đại diện (tự cắt vuông, nén nhẹ) và chèn ảnh nền trang Bio.
   - Tùy chỉnh độ tối lớp phủ (`0%–85%`) và độ làm mờ (`0–20px`) để chữ luôn dễ đọc trên ảnh nền.
2. **Bài hát nền MP3 / Link nhạc (`🎵 Nhạc`)**:
   - Tải trực tiếp file `.mp3`, `.wav`, `.m4a`, `.ogg`, `.mp4` từ máy (file `<= 2.5 MB` tự nhúng vào `profile-config.js`; file lớn hơn nên chép vào thư mục `DU_AN_3` rồi gõ tên file như `nhac.mp3`).
   - Dán link **`.mp3` trực tiếp** (hỗ trợ nút tải MP3) hoặc dán link **YouTube / Spotify / SoundCloud** để tự hiện khung phát nhạc ngay trên trang Bio.
   - *Lưu ý:* Trình duyệt web tĩnh không tự tải hay tách thành file `.mp3` từ link trang web như TikTok/YouTube được; nếu cần phát nhạc từ video TikTok, hãy tải video về máy trước.
3. **Thêm / Sửa / Xóa nhanh trực tiếp trên trang**:
   - Dùng **`➕ Thêm link`**, **`➕ Thêm tài liệu`** và nút **`✏️`** / **`🗑`** cạnh từng thẻ, sau đó bấm **`💾 Lưu`** để tải về `profile-config.js` mới.
4. **Kho Tài Liệu Google Drive & Bộ lọc tìm kiếm**:
   - Kết nối thư mục Drive tổng + danh sách tài liệu con (`DRIVE`, `PDF`, `DOCS`, `SHEET`, `SLIDE`, `VIDEO`), hỗ trợ tìm nhanh theo tên môn và copy link 1 chạm.
5. **Chỉnh Màu & Kiểu Dáng (`🎨 Màu & Nền`)**:
   - 6 bộ màu dựng sẵn + tự phối màu nhấn, màu nền, độ bo góc, chất liệu thẻ và font chữ.

---

## Cách đưa lên mạng để lấy link gắn TikTok / FB / Zalo
1. Chỉnh xong thông tin, bấm **`💾 Lưu`** (hoặc trong **`✏️ Sửa`**) để tải `profile-config.js` mới và chép đè vào thư mục `DU_AN_3`.
2. Nếu dùng file nhạc `.mp3` lớn (> 2.5 MB) hoặc ảnh đặt riêng, nhớ chép file đó vào cùng thư mục `DU_AN_3`.
3. Đẩy thư mục `DU_AN_3` lên **GitHub Pages** để lấy đường dẫn `https://...` dán vào tiểu sử TikTok, Facebook, Zalo.
