#!/bin/sh
# Poll the reminder sender every 60s, aligned to minute boundary.
echo "[cron] reminder loop started, TZ=$TZ"
while true; do
  # sleep until next minute boundary
  SECS=$(date +%S)
  SLEEP=$((60 - 10#$SECS))
  sleep "$SLEEP"
  RESP=$(curl -s -m 30 -X POST -H "x-cron-secret: ${CRON_SECRET}" "http://app:3000/api/internal/run-reminders" 2>&1)
  echo "[cron] $(date '+%Y-%m-%d %H:%M:%S') -> $RESP"
done
