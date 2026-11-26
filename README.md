# Mayushi

**RU:** Плагин для десктопной версии OpenCode, который заменяет стандартный звук
уведомления на свой. Девять встроенных звуков, выбор своего файла, кнопка теста
и страница настроек с баннером.

**EN:** An OpenCode Desktop plugin that replaces the built-in notification sound
with your own. Nine built-in sounds, a custom file option, a test button, and a
settings page with a banner.

- Plugin / плагин: `opencode-mayushi`
- Author / автор: **EnotinTECH**
- License: MIT
- Type: OpenCode Desktop GUI plugin (V2, `./gui-experimental`)

> **Язык / Language:** плагин использует язык интерфейса OpenCode. Базовый язык —
> английский; русский включается, когда интерфейс OpenCode русский. Для всех
> остальных языков используется английский. Это одинаково работает на Windows,
> Linux и macOS — системные переменные `LANG`/`LC_ALL` не используются.
>
> The plugin follows OpenCode's interface language. English is the base locale;
> Russian is used when the OpenCode interface is Russian. Every other language
> falls back to English. This is identical on Windows, Linux, and macOS.

---

## Установка

### 1. Установите плагин

После публикации на npm:

```sh
opencode plugin add opencode-mayushi@latest
```

Или добавьте пакет в глобальный конфиг OpenCode вручную.

### 2. Откройте глобальный конфиг

| ОС | Путь |
| --- | --- |
| Windows | `%USERPROFILE%\.config\opencode\opencode.json` (или `.jsonc`) |
| macOS / Linux | `~/.config/opencode/opencode.json` (или `.jsonc`) |

Добавьте `opencode-mayushi` в массив `plugins`, не трогая остальные настройки:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-mayushi"]
}
```

Для GUI-плагина важен именно **глобальный** конфиг: Desktop не читает GUI-плагины
из `cli.json`.

### 3. Перезапустите OpenCode Desktop один раз

После этого конфиг и GUI перезагружаются автоматически. Если плагин был в состоянии
ошибки, нажмите **Reload** в `Settings → Extensions → Plugins`.

### 4. Настройте звук

Откройте `Settings → Mayushi`:

- **Use custom sound** — включение/выключение подмены звука.
- Ниже — единообразный список из четырёх строк: **Общий звук**, **Завершение
  сессии**, **Ошибка**, **Запрос разрешения**. У каждой строки одинаковые
  элементы: селектор пресета (или «Свой файл»), кнопка **Choose file** при
  выборе своего файла и своя кнопка **Test**.
- У трёх событий есть дополнительный вариант **Как общий** — использовать звук
  из строки «Общий звук». По умолчанию Mayushi.

Если вместе с вашим звуком слышен стандартный, отключите звуки в
`Settings → Notifications` (строки Agent / Errors).

### Обновление и удаление

```sh
opencode plugin update opencode-mayushi
opencode plugin remove opencode-mayushi
```

После удаления уберите запись из массива `plugins` в конфиге.

---

## Installation

### 1. Install the plugin

Once published on npm:

```sh
opencode plugin add opencode-mayushi@latest
```

Or add the package to your global OpenCode config manually.

### 2. Open the global config

| OS | Path |
| --- | --- |
| Windows | `%USERPROFILE%\.config\opencode\opencode.json` (or `.jsonc`) |
| macOS / Linux | `~/.config/opencode/opencode.json` (or `.jsonc`) |

Add `opencode-mayushi` to the `plugins` array and preserve all other settings:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-mayushi"]
}
```

The **global** config matters here: OpenCode Desktop does not load GUI plugins
from `cli.json`.

### 3. Restart OpenCode Desktop once

After that, config and GUI changes reload automatically. If the plugin row is in
an error state, press **Reload** in `Settings → Extensions → Plugins`.

### 4. Choose your sound

Open `Settings → Mayushi`:

- **Use custom sound** — enable/disable the replacement.
- Below it is one uniform list of four rows: **Default sound**, **Session complete**,
  **Error**, and **Permission request**. Every row has the same controls: a preset
  selector (or "Custom file"), a **Choose file** button when a custom file is
  selected, and its own **Test** button.
- The three event rows also offer **Same as default**, which inherits the sound
  from the "Default sound" row. Mayushi is the default preset.

If you hear both the default sound and your own, turn off sounds in
`Settings → Notifications` (Agent / Errors rows).

### Update and uninstall

```sh
opencode plugin update opencode-mayushi
opencode plugin remove opencode-mayushi
```

Then remove the entry from the `plugins` array in your config.

Sources and likely rights holders of the bundled sounds are listed in
[CREDITS.md](CREDITS.md). The sounds remain the property of their respective owners;
Mayushi is not affiliated with them.

---


События, которые можно переопределить / Events that can be overridden:

| Settings row | Server event |
| --- | --- |
| Session complete | `session.execution.succeeded` |
| Error | `session.execution.failed` |
| Permission request | `permission.asked` |

«Как общий» / "Same as default" использует звук из строки «Общий звук» / "Default sound".
Свой файл для события задаётся отдельным полем пути.

Поддерживаемые форматы своего файла: mp3, wav, ogg, m4a, aac, flac.
Custom file formats: mp3, wav, ogg, m4a, aac, flac.

---

## Сборка из исходников / Building from source

```sh
npm install
npm run build
npm run typecheck
```

`prebuild` генерирует `src/gui/preset-sounds.ts` из `assets/*.mp3` и
`src/gui/branding.ts` из `assets/head.png`. Для локальной установки добавьте в
глобальный конфиг путь к папке плагина вместо имени пакета.

`prebuild` generates `src/gui/preset-sounds.ts` from `assets/*.mp3` and
`src/gui/branding.ts` from `assets/head.png`. For a local install, put the plugin
directory path in the global config instead of the package name.

> GUI plugin API in OpenCode is experimental. See `AGENTS.md` for agent-friendly
> installation steps and troubleshooting.
