#!/usr/bin/env bash
set -euo pipefail
data="${XDG_DATA_HOME:-$HOME/.local/share}"
desklet="$data/cinnamon/desklets/digital-eye-mini@digitaleye"
if [[ "$EUID" == 0 ]]; then echo "Run as your regular desktop user, not root." >&2; exit 1; fi
if [[ -L "$desklet" || ! -f "$desklet/.digital-eye-mini-installed" || -f "$desklet/.digital-eye-linux-installed" ]]; then
    echo 'No standalone-owned desklet found; nothing removed.' >&2; exit 1
fi
if [[ "${1:-}" != '--confirm-removed-from-desktop' ]]; then
    echo 'Remove Digital Eye Mini from your Cinnamon Desktop first. Then rerun: bash uninstall.sh --confirm-removed-from-desktop' >&2
    exit 2
fi
rm -rf -- "$desklet"
echo 'Standalone desklet removed. Cinnamon preferences were not modified.'
