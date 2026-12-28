#!/usr/bin/env bash
set -euo pipefail
url='https://github.com/Msboots/digital-eye-mini/releases/download/v1.0.0'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -fsSL "$url/digital-eye-mini-v1.0.0.tar.gz" -o "$tmp/digital-eye-mini-v1.0.0.tar.gz"
curl -fsSL "$url/SHA256SUMS" -o "$tmp/SHA256SUMS"
cd "$tmp"
sha256sum -c SHA256SUMS
tar -xzf digital-eye-mini-v1.0.0.tar.gz
bash digital-eye-mini-1.0.0/install.sh "$@"
