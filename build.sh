#!/usr/bin/env bash
# Compilación local → dist/recap_<versión>.0.zip
set -euo pipefail
cd "$(dirname "$0")"
scripts/package.sh "$(tr -d ' \n' < VERSION)"
