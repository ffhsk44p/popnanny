#!/bin/bash
# Kjøres én gang som root på n26, fra mappen filene ligger i. Trygg å kjøre på nytt.
set -euo pipefail
cd "$(dirname "$0")"
install -d -m 755 /data/popnanny /data/popnanny/community
install -m 644 stats.sql /usr/local/share/popnanny-community.sql
install -m 755 popnanny-community.sh /usr/local/sbin/popnanny-community.sh
/usr/local/sbin/popnanny-community.sh
echo '*/15 * * * * root /usr/local/sbin/popnanny-community.sh >/dev/null 2>>/var/log/popnanny-community.log' > /etc/cron.d/popnanny-community
chmod 644 /etc/cron.d/popnanny-community
echo "Ferdig:"; cat /data/popnanny/community/stats.json
