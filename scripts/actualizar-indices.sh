#!/usr/bin/env sh
# Regenera content/<carpeta>/_index.json (Linux / macOS / servidor / CI).
# Ignora los ficheros que empiezan por "_". Uso: sh scripts/actualizar-indices.sh
set -eu
cd "$(dirname "$0")/../content"

for dir in */; do
  dir=${dir%/}
  out="$dir/_index.json"
  sep=""
  count=0
  {
    printf '['
    for f in $(cd "$dir" && ls -1 -- *.json 2>/dev/null | grep -v '^_' | LC_ALL=C sort); do
      printf '%s\n  "%s"' "$sep" "$f"
      sep=","
      count=$((count + 1))
    done
    [ "$count" -gt 0 ] && printf '\n'
    printf ']\n'
  } > "$out.tmp"
  mv "$out.tmp" "$out"
  printf '  %-16s %s elementos\n' "$dir" "$(grep -c '"' "$out" || true)"
done
echo "Indices actualizados."
