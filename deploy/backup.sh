#!/usr/bin/env bash
# Daily PostgreSQL backup: compressed pg_dump in /var/backups/qa-arena, keeping the last 14 days.
# Restore: gunzip -c FILE.sql.gz | docker compose exec -T db psql -U qa_arena qa_arena
set -euo pipefail
umask 077
cd "$(dirname "$0")"
dir=/var/backups/qa-arena
mkdir -p "$dir" && chmod 700 "$dir"
file="$dir/qa_arena-$(date -u +%F-%H%M).sql.gz"
docker compose exec -T db pg_dump -U qa_arena --clean --if-exists qa_arena | gzip -9 > "$file.tmp"
mv "$file.tmp" "$file"
find "$dir" -name 'qa_arena-*.sql.gz' -mtime +14 -delete
echo "$(date -u '+%F %T') backup $(basename "$file") $(du -h "$file" | cut -f1)"
