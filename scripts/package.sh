#!/usr/bin/env bash
# Empaqueta el plugin para un repositorio de Jellyfin.
#   scripts/package.sh <versión> <10.11|12>
# Genera dist/recap_<versión-completa>.zip con la DLL y meta.json.
set -euo pipefail
VERSION="$1"; TARGET="$2"
cd "$(dirname "$0")/.."
case "$TARGET" in
  10.11) ABI="10.11.0.0"; REV=0 ;;
  12)    ABI="12.0.0.0";  REV=1 ;;
  *) echo "Destino desconocido: $TARGET" >&2; exit 1 ;;
esac
# El 4º número distingue la compilación: .0 = Jellyfin 10.11, .1 = Jellyfin 12.
FULL="${VERSION}.${REV}"
OUT="dist/build-$TARGET"
rm -rf "$OUT" && mkdir -p "$OUT"
dotnet publish Jellyfin.Plugin.Recap/Jellyfin.Plugin.Recap.csproj -c Release \
  -p:JellyfinTarget="$TARGET" -p:AssemblyVersion="$FULL" -p:FileVersion="$FULL" -o "$OUT/publish" >/dev/null
cp "$OUT/publish/Jellyfin.Plugin.Recap.dll" "$OUT/"
python3 - "$OUT/meta.json" "$FULL" "$ABI" <<'PY'
import json, sys, datetime
path, version, abi = sys.argv[1:]
json.dump({
    "category": "General",
    "changelog": "",
    "description": "Resumen anual en formato stories con lo más visto y escuchado, disponible en /recap/{año}, con una identidad visual distinta para cada año (2021–2026).",
    "guid": "7b1f3c2e-5a4d-4e8b-9c61-2d0f8a9e7c41",
    "name": "Recap",
    "overview": "Tu año en Jellyfin, en stories",
    "owner": "euskonet",
    "targetAbi": abi,
    "timestamp": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "version": version,
    "status": "Active",
    "autoUpdate": True,
    "assemblies": ["Jellyfin.Plugin.Recap.dll"],
}, open(path, "w"), ensure_ascii=False, indent=2)
PY
ZIP="dist/recap_${FULL}.zip"
rm -f "$ZIP"
(cd "$OUT" && zip -q "../recap_${FULL}.zip" Jellyfin.Plugin.Recap.dll meta.json)
rm -rf "$OUT"
echo "$ZIP"
