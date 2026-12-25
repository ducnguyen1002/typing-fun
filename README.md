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
