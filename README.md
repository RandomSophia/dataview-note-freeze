# Dataview Note Freeze

[中文说明](README.zh-CN.md) · [Install](#installation)

**Pause one DataviewJS dashboard. Let the others update.**

![Watch two notes diverge, refresh the paused one manually, then resume both.](docs/demo.gif)

Requires Dataview with JavaScript queries enabled. Run **Pause or resume DataviewJS refresh in current note**. The count may become stale. Use **Refresh pending DataviewJS blocks in current note** to catch up once. Run the first command again to resume. Ordinary Dataview queries are unaffected.

## Tested configuration

Verified initial rendering, per-note pause, manual refresh and resume with Obsidian 1.16.2 and Dataview 0.5.68. Only DataviewJS is affected.

## Features

- **Per-note pause & resume**: Freeze or resume automatic DataviewJS refreshes on the active Markdown note via command.
- **Initial render still works**: Opening a frozen note still renders its DataviewJS blocks once (`lastReload === 0`), and only subsequent background refreshes are deferred.
- **Manual refresh on demand**: Run **Refresh pending DataviewJS blocks in current note** while keeping the note frozen.
- **Automatic path tracking**: Keeps the frozen list in sync when notes or parent folders are renamed or deleted.
- **Safe Dataview compatibility checks**: Verifies both Dataview version (`0.5.x` by default) and the runtime `DataviewJSRenderer` interface before patching, and restores the original method cleanly on unload.
- **Settings management**: View Dataview connection status, manage frozen notes individually or resume all at once, and optionally allow untested Dataview versions that pass the interface check.

## Commands

- **Pause or resume DataviewJS refresh in current note**: Toggle automatic DataviewJS refreshes for the active Markdown note.
- **Refresh pending DataviewJS blocks in current note**: Immediately run deferred DataviewJS refreshes for the active frozen note without unfreezing it.

## Requirements

- [Dataview](https://github.com/blacksmithgu/obsidian-dataview) plugin (default range `0.5.x`. Mock tests do not establish compatibility with every release).

## Installation

### Manual installation

If using the plugin ZIP from Releases, extract it into `.obsidian/plugins/` so the entry point is `dataview-note-freeze/main.js`. Reload and enable the plugin. Alternatively, install individual files as follows.

1. Download `main.js` and `manifest.json` from the latest release.
2. Copy them into `<your-vault>/.obsidian/plugins/dataview-note-freeze/`.
3. Reload Obsidian and enable **Dataview Note Freeze** under **Settings → Community plugins**.

### Build from source

No external build packages are required (Node.js 18+):

```bash
node build.cjs
node tests/run.cjs
```

## Reporting a problem

Open an issue with your OS, Obsidian and plugin versions, steps and expected result. Use a fictional note instead of private content.

## License

[MIT](LICENSE)
