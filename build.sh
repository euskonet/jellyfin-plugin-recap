#!/usr/bin/env bash
# Compilación local: ./build.sh [10.11|12]  → dist/recap_<versión>.zip
set -euo pipefail
cd "$(dirname "$0")"
scripts/package.sh "${VERSION:-1.0.0}" "${1:-10.11}"
