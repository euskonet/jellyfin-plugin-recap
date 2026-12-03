#!/usr/bin/env python3
"""Añade una versión al manifest.json del repositorio de plugins de Jellyfin.

uso: update_manifest.py <manifest.json> <zip> <versión-completa> <targetAbi> <url> <changelog>
"""
import datetime
import hashlib
import json
import os
import sys

manifest_path, zip_path, version, abi, url, changelog = sys.argv[1:7]
GUID = "7b1f3c2e-5a4d-4e8b-9c61-2d0f8a9e7c41"

manifest = []
if os.path.exists(manifest_path):
    with open(manifest_path, encoding="utf-8") as f:
        manifest = json.load(f) or []

plugin = next((p for p in manifest if p.get("guid") == GUID), None)
if plugin is None:
    plugin = {
        "guid": GUID,
        "name": "Recap",
        "description": "Resumen anual en formato stories con lo más visto y escuchado, disponible en /recap/{año}, con una identidad visual distinta para cada año (2021–2026).",
        "overview": "Tu año en Jellyfin, en stories",
        "owner": "euskonet",
        "category": "General",
        "imageUrl": "https://raw.githubusercontent.com/euskonet/jellyfin-plugin-recap/main/docs/icon.png",
        "versions": [],
    }
    manifest.append(plugin)

with open(zip_path, "rb") as f:
    checksum = hashlib.md5(f.read()).hexdigest()

plugin["versions"] = [v for v in plugin["versions"] if v.get("version") != version]
plugin["versions"].insert(0, {
    "version": version,
    "changelog": changelog,
    "targetAbi": abi,
    "sourceUrl": url,
    "checksum": checksum,
    "timestamp": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
})
# más reciente primero
plugin["versions"].sort(key=lambda v: [int(x) for x in v["version"].split(".")], reverse=True)

with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
    f.write("\n")
print(f"{version} ({abi}) -> {checksum}")
