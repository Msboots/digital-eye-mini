#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
data="${XDG_DATA_HOME:-$HOME/.local/share}"
desklet="$data/cinnamon/desklets/digital-eye-mini@digitaleye"
source="$root/desklet/digital-eye-mini@digitaleye"
if [[ "$EUID" == 0 ]]; then echo "Run as your regular desktop user, not root." >&2; exit 1; fi
if [[ "$#" != 0 ]]; then echo "Usage: ./install.sh" >&2; exit 2; fi
if [[ ! -f "$source/desklet.js" || ! -f "$source/metadata.json" ]]; then
    echo 'Extract the standalone release archive before running install.sh.' >&2; exit 1
fi
if [[ -e "$desklet" || -L "$desklet" ]]; then
    if [[ -d "$desklet" && ! -L "$desklet" && -f "$desklet/.digital-eye-mini-installed" ]]; then
        echo 'Digital Eye Mini is already installed. Remove it from the desktop and uninstall the previous standalone version before replacing it.'
        exit 0
    elif [[ -d "$desklet" && ! -L "$desklet" && -f "$desklet/.digital-eye-linux-installed" ]]; then
        echo 'Digital Eye Mini is already installed by Digital Eye Linux. Nothing was changed.'
        exit 0
    else
        echo "Refusing to overwrite existing desklet: $desklet" >&2; exit 1
    fi
fi
mkdir -p "$(dirname "$desklet")"
stage="$(mktemp -d "$(dirname "$desklet")/.digital-eye-mini.XXXXXXXX")"
trap 'rm -rf -- "$stage"' EXIT
cp -a "$source/." "$stage/"
cp "$root/LICENSE" "$root/NOTICE" "$root/OFL-JetBrainsMono.txt" "$root/uninstall.sh" "$stage/"
touch "$stage/.digital-eye-mini-installed"
# Atomic rename, no clobber and never merge into an existing directory.
mv -T -n -- "$stage" "$desklet"
if [[ -d "$stage" ]]; then echo 'Desklet appeared during installation; nothing overwritten.' >&2; exit 1; fi
echo 'Digital Eye Mini installed. Cinnamon desktop → right-click → Desklets → Digital Eye Mini → Add.'
