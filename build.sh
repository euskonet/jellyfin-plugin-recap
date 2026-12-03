#!/usr/bin/env bash
# Compila el plugin y deja un zip instalable en dist/.
#   ./build.sh          -> Jellyfin 10.11.x (.NET 9)
#   ./build.sh 12       -> Jellyfin 12.x    (.NET 10)
set -euo pipefail
TARGET="${1:-10.11}"
cd "$(dirname "$0")"
OUT="dist/recap-jellyfin-$TARGET"
rm -rf "$OUT" && mkdir -p "$OUT"
dotnet publish Jellyfin.Plugin.Recap/Jellyfin.Plugin.Recap.csproj -c Release -p:JellyfinTarget="$TARGET" -o "$OUT/publish" >/dev/null
cp "$OUT/publish/Jellyfin.Plugin.Recap.dll" "$OUT/"
rm -rf "$OUT/publish"
(cd "$OUT" && zip -q "../recap-jellyfin-$TARGET.zip" Jellyfin.Plugin.Recap.dll)
echo "Listo: dist/recap-jellyfin-$TARGET.zip  (copia Jellyfin.Plugin.Recap.dll en <datos>/plugins/Recap/)"
