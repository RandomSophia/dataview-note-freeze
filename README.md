# Dataview Note Freeze

[中文说明](README.zh-CN.md) · [Installation](#installation)

Pause automatic DataviewJS refreshes on a single note while other notes continue updating normally.

Useful for heavy DataviewJS dashboards or summary notes that otherwise recalculate and flicker whenever any file in the vault changes, or when you want to hold one view static and refresh it manually on demand.

![Compare a live dashboard with a frozen one, manually refresh the frozen note once, then resume automatic updates.](docs/demo.gif)

## Features

- **Per-note pause and resume**: Freeze or resume automatic DataviewJS refreshes for the active Markdown note via command, without affecting other notes.
- **Initial render preserved**: Opening a frozen note still renders its DataviewJS blocks once. Only subsequent background refreshes triggered by vault changes are deferred.
- **Manual refresh on demand**: Run **Refresh pending DataviewJS blocks in current note** to update a frozen note once without unfreezing it.
- **Automatic path tracking**: Keeps the frozen list updated when notes or parent folders are renamed, moved, or deleted.
- **Settings overview**: View Dataview connection status, inspect all frozen notes, and resume them individually or all at once.

## Quick start

1. Install [Dataview](https://github.com/blacksmithgu/obsidian-dataview) and turn on **Enable JavaScript Queries** in its settings.
2. Open the note you want to freeze and run **Pause or resume DataviewJS refresh in current note**.
3. Run **Refresh pending DataviewJS blocks in current note** whenever you want a single manual update while keeping the note frozen.
4. Run the first command again to resume automatic refreshes.

## Commands & Settings

### Commands

- **Pause or resume DataviewJS refresh in current note**: Toggle automatic DataviewJS refreshes for the active Markdown note.
- **Refresh pending DataviewJS blocks in current note**: Immediately run deferred DataviewJS refreshes for the active frozen note while keeping it frozen.

### Settings

Open **Settings → Dataview Note Freeze** to check Dataview status, manage frozen notes, or allow testing on other Dataview versions that pass the runtime interface check.

## Notes & Compatibility

- **DataviewJS only**: Ordinary Dataview (DQL) queries are not affected.
- **Requirements and tested environment**: Requires [Dataview](https://github.com/blacksmithgu/obsidian-dataview). Enabled by default for Dataview `0.5.x`, with a runtime compatibility check before hooking into DataviewJS and full restoration on unload. Verified in a real vault on Obsidian 1.16.2 with Dataview 0.5.68 (automated tests do not guarantee compatibility with every Dataview release).

## Installation

### Manual installation

- **From ZIP**: Download `dataview-note-freeze-<version>.zip` from [Releases](https://github.com/RandomSophia/dataview-note-freeze/releases), extract it into `<your-vault>/.obsidian/plugins/` so `dataview-note-freeze/main.js` exists, then reload Obsidian and enable **Dataview Note Freeze** in **Settings → Community plugins**.
- **Individual files**: Download `main.js` and `manifest.json` from the latest release and place them in `<your-vault>/.obsidian/plugins/dataview-note-freeze/`.

### Build from source

Requires Node.js 18+ (no external packages needed):

```bash
node build.cjs
node tests/run.cjs
```

## Issues

Open an issue with your OS, Obsidian version, plugin version, steps to reproduce, and expected result. Use sample text instead of private notes.

## License

[MIT](LICENSE)
