# PopNanny

Popcorn timer web app that listens to the popping in your microwave and warns you before it burns. Audio is processed only on the device.

Static PWA served by nginx (Dockerfile). Health check: `/healthz`. Live at https://popnanny.com

## «Fra andre kjøkken»

`tools/community/` lager `community/stats.json` fra frivillig delte poser i Umami (bare samletall). Installer på serveren med `installer.sh`, og monter `/data/popnanny/community` på `/usr/share/nginx/html/community` i Coolify. Uten filen viser appen bare «Her kommer det».
