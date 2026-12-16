# PopNanny

Popcorn timer web app that listens to the popping in your microwave and warns you before it burns. Audio is processed only on the device.

Static PWA served by nginx (Dockerfile). Health check: `/healthz`. Live at https://popnanny.com

## «Fra andre kjøkken»

`tools/community/` lager `community/stats.json` fra frivillig delte poser i Umami (bare samletall). Installer på serveren med `installer.sh`, og monter `/data/popnanny/community` på `/usr/share/nginx/html/community` i Coolify. Uten filen viser appen bare «Her kommer det».

## Språk og søkemotorer

Hvert språk har egen adresse: `/` (engelsk), `/no/`, `/sv/`, `/da/`, `/de/`, `/fr/`, `/es/` og `/pt/`. `index.html` og `about.html` i rotmappen er kilden. Språkmappene og `sitemap.xml` lages, og skal ikke endres for hånd:

    python3 tools/i18n-build.py && python3 tools/lang-build.py

Titler og beskrivelser for søk ligger i `tools/i18n-sok.json`. Oppdater `DATE` i `tools/lang-build.py` når innholdet endres. `python3 tools/lang-build.py --sjekk` feiler hvis noe ikke er bygget på nytt.

Forsiden `/` følger lagret valg eller telefonens språk. De andre adressene viser alltid sitt eget språk.
