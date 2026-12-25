FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html style.css favicon.svg robots.txt llms.txt sitemap.xml og-image.jpg /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
