FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html style.css seo.css favicon.svg robots.txt llms.txt sitemap.xml og-image.jpg /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
COPY game-luyen-go /usr/share/nginx/html/game-luyen-go
COPY hoc-dat-tay-10-ngon /usr/share/nginx/html/hoc-dat-tay-10-ngon
COPY do-toc-do-go-phim /usr/share/nginx/html/do-toc-do-go-phim
COPY cach-luyen-go-10-ngon-nhanh /usr/share/nginx/html/cach-luyen-go-10-ngon-nhanh
COPY bao-nhieu-tu-phut-la-go-nhanh /usr/share/nginx/html/bao-nhieu-tu-phut-la-go-nhanh
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
