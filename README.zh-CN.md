# Dataview Note Freeze

[English README](README.md) · [安装](#安装与构建)

**只暂停当前笔记的 DataviewJS 刷新。**

![对照两篇笔记的计数变化，手动刷新暂停的笔记，再恢复自动更新。](docs/demo.gif)

需要 Dataview 并启用 JavaScript 查询。运行 **Pause or resume DataviewJS refresh in current note**。暂停后数字可能过时，用 **Refresh pending DataviewJS blocks in current note** 单次刷新。再次执行第一条命令即可恢复。普通 Dataview 查询不受影响。

## 验证环境

在 Obsidian 1.16.2 和 Dataview 0.5.68 上验证了首次渲染、单篇暂停、手动刷新和恢复。仅影响 DataviewJS。

## 主要功能

- **按笔记暂停与恢复**：通过命令切换当前打开的 Markdown 笔记是否暂停 DataviewJS 自动刷新。
- **不影响首次渲染**：打开已冻结的笔记时，DataviewJS 仍会完成首次渲染（`lastReload === 0`），只延后后续的索引变动触发的自动刷新。
- **冻结期间按需手动刷新**：在保持冻结的前提下，可通过命令立即刷新当前笔记里挂起的 DataviewJS 块。
- **自动同步文件路径**：重命名笔记、移动目录或删除笔记时，自动更新冻结列表。
- **版本范围与接口校验**：默认在 Dataview `0.5.x` 范围内启用，并在挂载前通过运行时探针核对 `DataviewJSRenderer` 接口形态；卸载插件时完整还原原始方法并恢复挂起的刷新。
- **设置面板管理**：在设置页查看 Dataview 连接状态、逐条恢复或一键全部恢复已冻结笔记，也可按需开启对其他版本的兼容尝试（仍需通过接口检查）。

## 命令

- **Pause or resume DataviewJS refresh in current note**：暂停或恢复当前笔记的 DataviewJS 自动刷新。
- **Refresh pending DataviewJS blocks in current note**：在当前笔记保持冻结的情况下，立即执行挂起的 DataviewJS 刷新。

## 依赖

- 需要先安装并启用 [Dataview](https://github.com/blacksmithgu/obsidian-dataview) 插件（默认版本范围为 `0.5.x`，模拟测试不代表所有版本都经过实机验证）。

## 安装与构建

### 手动安装

使用 Release 中的插件 ZIP 时，解压到库内的 `.obsidian/plugins/`，确保目录为 `dataview-note-freeze/main.js`。重新加载并启用插件。以下是分文件安装步骤。

1. 从 Release 下载 `main.js` 和 `manifest.json`。
2. 放到 `<你的库>/.obsidian/plugins/dataview-note-freeze/` 目录。
3. 重载 Obsidian，在社区插件中启用 **Dataview Note Freeze**。

### 从源码构建与测试

无需安装第三方构建依赖（需要 Node.js 18+）：

```bash
node build.cjs
node tests/run.cjs
```

## 反馈

请在 Issues 中附上 Obsidian、插件版本、系统、复现步骤与预期结果。请用虚构笔记替换私人内容。

## 许可协议

[MIT](LICENSE)
