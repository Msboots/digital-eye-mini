<div align="center">

# DIGITAL EYE · MINI

**A tiny animated eye that looks back at you.**

![Digital Eye Mini in action](docs/demo.gif)

[![Release](https://img.shields.io/badge/release-v1.0.0-38b86b)](https://github.com/Msboots/digital-eye-mini/releases/latest)
![Platform](https://img.shields.io/badge/Linux-Cinnamon-70a43d)
[![License: MIT](https://img.shields.io/badge/license-MIT-38b86b)](LICENSE)

[Русский](README.ru.md) · [Releases](https://github.com/Msboots/digital-eye-mini/releases)

</div>

## Small, independent and alive

This is the standalone **Digital Eye Mini** Cinnamon desklet. It doesn't need the full Digital Eye wallpaper, an OpenGL process, network access or an account. The pre-rendered eye has 90 frames and refreshes at approximately 12 FPS.

- Cursor tracking in nine directions, with autonomous gaze after two seconds of inactivity.
- Digital glyph animation and blinking; transparent, clean eye-only background.
- Adjustable size (64–300 px), cursor tracking and animation.
- No wallpaper changes, Cinnamon restart or automatic enabling. Add it yourself from the Desklets menu.

The preview uses the shipping frame atlas with a synthetic pointer on a generated background, not a personal desktop recording.

## Install with one command

Linux Mint with the Cinnamon desktop (X11 is the tested release environment), curl and standard shell utilities. Run as your regular desktop user.

```bash
curl -fsSL https://github.com/Msboots/digital-eye-mini/releases/download/v1.0.0/install-online.sh | bash
```

The bootstrap checks the archive's SHA-256 before installing. To inspect the scripts first, download the assets from [Releases](https://github.com/Msboots/digital-eye-mini/releases); for manual/offline installation unpack the archive and run `./install.sh`.

Then **right-click desktop → Desklets → Digital Eye Mini → Add**. Configure the desklet through Cinnamon. The GUI settings labels are currently Russian.

Already installed through [Digital Eye Linux](https://github.com/Msboots/digital-eye-linux)? Its Mini uses the same Cinnamon UUID. This installer detects it and leaves it untouched. It also refuses to overwrite unowned desklet directories. Choose either package to install Mini; don't install both copies.

## Uninstall the standalone Mini

First remove Digital Eye Mini from the desktop in Cinnamon's Desklets panel. Then run:

```bash
bash "${XDG_DATA_HOME:-$HOME/.local/share}/cinnamon/desklets/digital-eye-mini@digitaleye/uninstall.sh" --confirm-removed-from-desktop
```

The uninstall script removes only the standalone-owned desklet directory, not the full Digital Eye package or saved Cinnamon preferences.

## Source and privacy

Original Digital Eye OWL shader by **daniil43ru**, from [omarchy-widgets](https://github.com/SimonSchubert/omarchy-widgets/tree/main/faces/daniil43ru/digital-eye), MIT. The original copyright and [JetBrains Mono OFL](OFL-JetBrainsMono.txt) are retained. This is an independent port, not an official OMA Launcher or Cinnamon project.

Runtime uses the desktop pointer and local frame images. There is no camera, microphone, telemetry or cloud service. Frame-generation sources are in `tools/` and not required for normal use. To regenerate the 90 images with GTK/OpenGL, Pillow and NumPy installed, from an isolated X11 session run:

```bash
EYE_BASE="$PWD/tools/source" EYE_DEST="$PWD/desklet/digital-eye-mini@digitaleye" /usr/bin/python3 tools/render-frames-clean.py
```

The frame generator opens a small temporary window. Normal installation uses the supplied PNG frames and doesn't run it.
