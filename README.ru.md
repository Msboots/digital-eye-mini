# Digital Eye Mini

![Демонстрация](docs/demo.gif)

Самостоятельный маленький анимированный глаз для Cinnamon. Большой глаз и OpenGL-фоновый процесс не нужны: используются 90 заранее подготовленных кадров, частота около 12 FPS.

- Зрачок следует за курсором в девяти направлениях, после двух секунд покоя глаз самостоятельно меняет направление.
- Моргание и цифровые символы внутри глаза; чистый прозрачный фон.
- Настройки размера 64–300 px, слежения и анимации.
- Не меняет обои, не перезапускает Cinnamon, не включает виджет автоматически.

## Установка одной командой

Linux Mint с Cinnamon (проверено в среде X11), curl и стандартные системные утилиты.

```bash
curl -fsSL https://github.com/Msboots/digital-eye-mini/releases/download/v1.0.0/install-online.sh | bash
```

Архив проверяется по SHA-256. После установки: **правой кнопкой по рабочему столу → Десклеты → Digital Eye Mini → Добавить**.

Если Mini уже установлен из [Digital Eye Linux](https://github.com/Msboots/digital-eye-linux), повторная установка не нужна: UUID один и тот же. Установщик не перезаписывает существующие чужие файлы. Для ручной установки распакуйте архив релиза и выполните `./install.sh`.

## Удаление

Сначала уберите Mini с рабочего стола через Десклеты, затем:

```bash
bash "${XDG_DATA_HOME:-$HOME/.local/share}/cinnamon/desklets/digital-eye-mini@digitaleye/uninstall.sh" --confirm-removed-from-desktop
```

Удаляется только самостоятельная версия Mini, настройки Cinnamon не меняются.

## Лицензия

Исходный OWL — Digital Eye автора **daniil43ru** ([omarchy-widgets](https://github.com/SimonSchubert/omarchy-widgets/tree/main/faces/daniil43ru/digital-eye)), MIT. Атрибуция и лицензия JetBrains Mono OFL сохранены. Демонстрация создана из кадров Mini с синтетическим курсором, без записи личного рабочего стола. Телеметрии, сети и доступа к микрофону или камере нет.
