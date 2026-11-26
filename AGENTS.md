# AGENTS.md — Mayushi plugin instructions for OpenCode agents

You are operating inside OpenCode. This directory contains an OpenCode Desktop
GUI plugin named **Mayushi** (`opencode-mayushi`, author EnotinTECH). Follow these
steps when a user asks to install, configure, verify, update, or troubleshoot it.

## Scope and hard rules

- This is a **GUI plugin for OpenCode Desktop (V2)**. It is configured in the
  **global** config `opencode.json(c)`, never in `cli.json`.
- Never overwrite the whole config file. Read it, add only the Mayushi entry to
  the `plugins` array, and preserve every other field, including other plugins
  and entries prefixed with `-` (disabled plugins).
- Never remove unrelated plugins or disable built-in plugins unless the user asks.
- Back up the config before editing if it is large or hand-written.
- Do not edit plugin source, generated files, or assets unless the user explicitly
  asks for a code change.
- Generated files must not be edited by hand:
  `src/gui/preset-sounds.ts` and `src/gui/branding.ts`. Change `assets/` and run
  `npm run build` instead.

## Locate the global config

- Windows: `%USERPROFILE%\.config\opencode\opencode.json` (or `.jsonc`)
- macOS / Linux: `~/.config/opencode/opencode.json` (or `.jsonc`)

The config may be JSONC (comments allowed). Validate it after editing with a JSON
parser if possible; do not silently drop comments when editing by hand.

## Install — published package

1. Run `opencode plugin add opencode-mayushi@latest`.
2. Confirm the global config's `plugins` array contains `"opencode-mayushi"`.
   Do not duplicate an existing entry.
3. If `opencode plugin add` is unavailable, add the entry manually:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-mayushi"]
}
```

## Install — local directory

Use this mode when the user wants to run the code from this checkout:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["C:/absolute/path/to/mayushi-release"]
}
```

Use forward slashes on Windows. The path must point to the directory containing
`package.json`, not to a single file. For a local plugin, run `npm install` and
`npm run build` first if `dist/gui-experimental.cjs` is missing.

## Reload and verify

- Config changes are watched and applied without a restart. Use `/reload` or
  `opencode service restart` only if the plugin does not appear.
- If the GUI was previously in an error state, ask the user to press **Reload** in
  `Settings → Extensions → Plugins` on the `mayushi` row.
- A full restart of OpenCode Desktop is required once after changing an Ipc
  contract or the audio interceptor. After that, GUI reloads are safe.
- Verify in the app:
  - `Settings → Extensions → Plugins`: `mayushi` is listed and has no error tab.
  - `Settings → Mayushi`: the page shows a banner, the preset selector, and the
    Test button.
  - Press **Test**: expect a success toast "Mayushi: sound played" with the name
    of the selected preset (or the chosen file), and hear that sound.

## Configuration semantics

- `Use custom sound` off: the plugin does nothing and the default sound remains.
- All sounds are presented as one uniform list of four rows: `default`, `complete`,
  `error`, and `permission`. Each row has a preset selector, an optional custom
  path with **Choose file**, and its own **Test** button.
- Preset ids: `tutturuu.mp3`, `huoah.mp3`, `applepay.mp3`, `coins.mp3`,
  `d2-gameisready.mp3`, `d2-silenced.mp3`, `icq.mp3`, `skype.mp3`, `win95.mp3`.
  Default is `tutturuu.mp3` (Mayushi).
- `Custom file`: the selector value `""`; the path field and **Choose file** become
  active. Choosing a file sets the preset to `""` automatically.
- An empty path with a preset selected is valid: the embedded preset is used.
- The three event rows map to `session.execution.succeeded`, `session.execution.failed`,
  and `permission.asked`. Value `"default"` means "Same as default" and inherits
  the `default` row; a preset id selects a built-in sound; `""` uses the row's own
  custom path.
- Localization follows OpenCode's interface language, not the OS locale. English
  is the base locale; Russian is used only when the interface is Russian. Do not
  add OS-locale detection (`LANG`, registry, `navigator.language`) to the plugin.
  Add or edit copy in `src/gui/i18n/en.ts` and `src/gui/i18n/ru.ts`.
- The settings are stored per app via `Store.global`; changes sync to all windows.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Plugin not listed | Check it is in the global config, not `cli.json`; restart Desktop once. |
| `Expected string` error | Main process still has an old Ipc contract; fully restart Desktop. |
| `__dirname is not defined` | Old build; rebuild with `npm run build` and reload the plugin. |
| `Cannot read properties of undefined (reading 'logo')` | Old build with custom icon; rebuild with the current sources. |
| Always plays Mayushi | Stale audio hook stacked from earlier GUI reloads; fully restart Desktop once. |
| Both default and custom sound audible | Turn off sounds in `Settings → Notifications` (Agent / Errors). |
| Custom file fails | Use a full absolute path; supported formats: mp3, wav, ogg, m4a, aac, flac. |
| Plugin row shows an error | Inspect `~/.local/share/opencode/log/opencode.log` for `mayushi` entries. |

## Update and uninstall

- Update: `opencode plugin update opencode-mayushi`
- Remove: `opencode plugin remove opencode-mayushi`, then remove its entry from
  the global `plugins` array. Do not delete unrelated configuration.

## Development

```sh
npm install
npm run build
npm run typecheck
```

Local rebuilds reload the GUI automatically. If the audio hook behaves strangely
after many reloads, recommend one full Desktop restart to clear the old prototype
patch.
