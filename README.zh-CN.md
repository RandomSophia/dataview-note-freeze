# Dataview Note Freeze

[English README](README.md) · [安装](#安装)

按单篇笔记暂停 DataviewJS 的自动刷新，库内其他笔记照常更新。

适用于计算量较大或需要对照数据的 DataviewJS 仪表盘与汇总页：编辑其他笔记时不再反复重算和闪烁，需要最新结果时可随时手动刷新一次。

![对照两篇笔记的实时变化：暂停其中一篇的自动刷新、按需手动刷新一次，再恢复自动更新。](docs/demo-zh.gif)

## 主要功能

- **按笔记暂停与恢复**：通过命令冻结或恢复当前笔记的 DataviewJS 自动刷新，不影响库内其他笔记。
- **保留首次渲染**：打开已冻结的笔记时仍会正常完成首次加载，仅暂缓后续由索引变动触发的后台刷新。
- **冻结期间手动刷新**：运行 **Refresh pending DataviewJS blocks in current note** 可在不解冻的前提下立即刷新一次。
- **路径自动同步**：重命名笔记、移动目录或删除笔记时自动更新冻结列表。
- **设置页集中管理**：查看 Dataview 连接状态、已冻结笔记列表，支持逐条恢复或全部恢复。

## 快速上手

1. 安装 [Dataview](https://github.com/blacksmithgu/obsidian-dataview) 插件并在设置中启用 JavaScript 查询。
2. 打开需要暂停刷新的笔记，运行 **Pause or resume DataviewJS refresh in current note**。
3. 暂停期间需要查看最新数据时，运行 **Refresh pending DataviewJS blocks in current note**。
4. 再次运行第一条命令即可恢复自动刷新。

## 命令与设置

### 命令

- **Pause or resume DataviewJS refresh in current note**：暂停或恢复当前笔记的 DataviewJS 自动刷新。
- **Refresh pending DataviewJS blocks in current note**：在当前笔记保持冻结的情况下，立即执行挂起的 DataviewJS 刷新。

### 设置

在 **设置 → Dataview Note Freeze** 中可查看 Dataview 状态、管理已冻结笔记，或按需允许在其他 Dataview 版本上尝试启用（仍需通过运行时接口校验）。

## 兼容性与说明

- **仅作用于 DataviewJS**：普通 Dataview（DQL）查询不受影响。
- **依赖与验证环境**：需搭配 [Dataview](https://github.com/blacksmithgu/obsidian-dataview) 使用，默认在 `0.5.x` 范围内启用，挂载前校验运行时接口，卸载时还原原始行为。已在 Obsidian 1.16.2 与 Dataview 0.5.68 上完成实机验证（模拟测试不代表覆盖所有版本）。

## 安装

### 手动安装

- **ZIP 压缩包**：从 [Releases](https://github.com/RandomSophia/dataview-note-freeze/releases) 下载 `dataview-note-freeze-<版本号>.zip`，解压到 `<你的库>/.obsidian/plugins/`，确保存在 `dataview-note-freeze/main.js`，重载 Obsidian 后在 **设置 → 第三方插件** 中启用 **Dataview Note Freeze**。
- **分文件安装**：下载最新 Release 中的 `main.js` 和 `manifest.json`，放入 `<你的库>/.obsidian/plugins/dataview-note-freeze/` 后重载并启用。

### 从源码构建与测试

无需第三方构建依赖（需要 Node.js 18+）：

```bash
node build.cjs
node tests/run.cjs
```

## 问题反馈

请在 Issues 中附上系统、Obsidian 版本、插件版本、复现步骤与预期结果，并使用示例文本替代私人笔记。

## 许可协议

[MIT](LICENSE)
