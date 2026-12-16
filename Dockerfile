FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY fonts /usr/share/nginx/html/fonts
COPY no /usr/share/nginx/html/no
COPY sv /usr/share/nginx/html/sv
COPY da /usr/share/nginx/html/da
COPY de /usr/share/nginx/html/de
COPY fr /usr/share/nginx/html/fr
COPY es /usr/share/nginx/html/es
COPY pt /usr/share/nginx/html/pt
COPY index.html i18n.js app.js manifest.webmanifest icon.svg icon-192.png icon-512.png apple-touch-icon.png og-image.png robots.txt sitemap.xml sw.js qr.svg about.html about.js /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
