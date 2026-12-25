# Gõ Là Ghiền!

Game diệt quái luyện gõ 10 ngón (QWERTY). HTML/CSS/JS thuần, không cần build: mở `index.html` là chơi.

- `js/data.js`: màn chơi, độ khó, từ vựng, bài học
- `js/themes.js`: giao diện theo mùa, quái và trùm của từng giao diện
- `js/i18n.js`: bản dịch tiếng Anh, tra theo chuỗi tiếng Việt gốc
- `js/heroes.js`: nhân vật người chơi và kiểu tấn công
- `js/audio.js`: nhạc và hiệu ứng tổng hợp bằng WebAudio
- `js/draw.js`: cảnh nền, quái, nhân vật
- `js/app.js`: lõi game, bài học, đo tốc độ

## Deploy

Easypanel lấy mã từ nhánh `main` trên GitHub và build bằng `Dockerfile` (nginx phục vụ file tĩnh).

Chạy thử trên máy: `docker build -t go-la-ghien . && docker run -p 8080:80 go-la-ghien`

## Thống kê

- Người truy cập: Google Tag Manager `GTM-MCW93H7C`. Game đẩy các sự kiện `screen_view`, `level_start`, `level_win`, `level_lose`, `endless_end`, `lesson_start`, `lesson_done`, `finger_practice_start`, `speed_test_done` vào `dataLayer`. Trong GTM tạo trigger kiểu Custom Event cho từng tên rồi gắn vào thẻ GA4 Event.
- Bot và người theo ngày hoặc tháng, từ log nginx: `sh tools/log-report.sh access.log day` (hoặc `month`).
