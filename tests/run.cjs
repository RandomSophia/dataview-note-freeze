"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const pluginDir = path.resolve(__dirname, "..");
const core = require(path.join(pluginDir, "src/core.js"));

let passed = 0;
async function test(name, fn) {
    await fn();
    console.log(`PASS ${name}`);
    passed++;
}

const notices = [];
class Plugin {
    registerEvent() {}
    addCommand(cmd) { (this.commands ||= []).push(cmd); }
    addSettingTab(tab) { this.settingTab = tab; }
    async loadData() { return this._stored || null; }
    async saveData(data) { this._stored = JSON.parse(JSON.stringify(data)); }
}
class PluginSettingTab {
    constructor(app, plugin) {
        this.app = app;
        this.plugin = plugin;
        this.containerEl = { empty() { this.items = []; }, items: [] };
    }
}
class Setting {
    constructor(el) {
        this.el = el;
        this.item = { name: "", desc: "", heading: false, buttons: [], toggles: [] };
        el.items.push(this.item);
    }
    setName(name) { this.item.name = name; return this; }
    setDesc(desc) { this.item.desc = desc; return this; }
    setHeading() { this.item.heading = true; return this; }
    addButton(fn) {
        const btn = {
            text: "",
            setButtonText(t) { this.text = t; return this; },
            setWarning() { return this; },
            onClick(cb) { this.cb = cb; return this; },
        };
        fn(btn);
        this.item.buttons.push(btn);
        return this;
    }
    addToggle(fn) {
        const t = {
            value: false,
            setValue(v) { this.value = v; return this; },
            onChange(cb) { this.cb = cb; return this; },
        };
        fn(t);
        this.item.toggles.push(t);
        return this;
    }
}
class Notice { constructor(message) { notices.push(message); } }

function loadPluginClass() {
    const context = {
        require: id => (id === "obsidian" ? { Notice, Plugin, PluginSettingTab, Setting } : core),
        module: { exports: {} },
        document: { createElement: () => ({}) },
        console,
        Promise,
        Set,
        Map,
    };
    vm.runInNewContext(fs.readFileSync(path.join(pluginDir, "main.js"), "utf8"), context);
    return context.module.exports;
}

function makeFakeRendererClass() {
    class FakeRenderer {
        constructor(origin) {
            this.origin = origin;
            this.lastReload = 0;
            this.container = { isConnected: true };
            this.renders = 0;
            this.cleanups = [];
            this.unloaded = false;
        }
        maybeRefresh() {}
        register(fn) { this.cleanups.push(fn); }
        unload() { this.unloaded = true; for (const fn of this.cleanups) fn(); }
        render() {
            this.renders++;
            this.lastReload = this.renders;
            return Promise.resolve();
        }
    }
    return FakeRenderer;
}

function makeHarness({ version = "0.5.70", stored = null, validShape = true } = {}) {
    const PluginClass = loadPluginClass();
    const FakeRenderer = makeFakeRendererClass();
    const vaultHandlers = {};
    let layoutCb = null;
    let activeFile = { path: "Projects/Dashboard.md", extension: "md" };

    const dataview = {
        manifest: { version },
        api: {
            async executeJs(_src, _el, component, origin) {
                const r = validShape ? new FakeRenderer(origin) : { origin, unload() {} };
                component.addChild(r);
            },
        },
    };

    const plugin = new PluginClass();
    plugin._stored = stored;
    plugin.app = {
        plugins: { plugins: { dataview } },
        workspace: {
            getActiveFile: () => activeFile,
            on: (event, cb) => { vaultHandlers[event] = cb; return {}; },
            onLayoutReady: cb => { layoutCb = cb; },
        },
        vault: {
            on: (name, cb) => { vaultHandlers[name] = cb; return {}; },
        },
    };

    return {
        plugin,
        FakeRenderer,
        vaultHandlers,
        setActiveFile: f => { activeFile = f; },
        runLayoutReady: () => layoutCb && layoutCb(),
    };
}

(async () => {
    await test("core version range and path helpers", () => {
        assert.equal(core.isSupportedDataviewVersion("0.5.68"), true);
        assert.equal(core.isSupportedDataviewVersion("0.5.70"), true);
        assert.equal(core.isSupportedDataviewVersion("0.6.0"), false);
        assert.equal(core.isSupportedDataviewVersion("0.6.0", true), true);
        assert.equal(core.isSupportedDataviewVersion("invalid"), false);

        const renamed = core.remapPathOnRename(["Dir/a.md", "Dir/Sub/b.md", "Dir2/c.md"], "Dir", "Archive");
        assert.equal(renamed.changed, true);
        assert.deepEqual(renamed.paths, ["Archive/a.md", "Archive/Sub/b.md", "Dir2/c.md"]);

        const removed = core.removePathOnDelete(["Dir/a.md", "Dir2/b.md"], "Dir");
        assert.equal(removed.changed, true);
        assert.deepEqual(removed.paths, ["Dir2/b.md"]);
    });

    await test("freezes subsequent refreshes while allowing initial render and manual refresh", async () => {
        const { plugin, FakeRenderer } = makeHarness({ version: "0.5.70" });
        await plugin.onload();
        await plugin.toggle("Projects/Dashboard.md");

        const frozenBlock = new FakeRenderer("Projects/Dashboard.md");
        const normalBlock = new FakeRenderer("Notes/Other.md");

        // Initial render (lastReload === 0) must run even when frozen.
        await frozenBlock.render();
        assert.equal(frozenBlock.renders, 1);
        assert.equal(frozenBlock.lastReload, 1);

        // Subsequent automatic refresh is deferred.
        await frozenBlock.render();
        assert.equal(frozenBlock.renders, 1);
        assert.equal(plugin.waiting.get("Projects/Dashboard.md").size, 1);

        // Other notes continue refreshing normally.
        await normalBlock.render();
        await normalBlock.render();
        assert.equal(normalBlock.renders, 2);

        // Manual refresh runs deferred block while staying frozen.
        const count = await plugin.refreshNow("Projects/Dashboard.md");
        assert.equal(count, 1);
        assert.equal(frozenBlock.renders, 2);
        assert.equal(plugin.frozen.has("Projects/Dashboard.md"), true);

        // Another automatic refresh is still deferred, then flushed on unfreeze.
        await frozenBlock.render();
        assert.equal(frozenBlock.renders, 2);
        await plugin.toggle("Projects/Dashboard.md");
        assert.equal(frozenBlock.renders, 3);
        assert.equal(plugin.frozen.has("Projects/Dashboard.md"), false);

        plugin.onunload();
    });

    await test("reconnects on layout change and can unfreeze with Dataview disabled", async () => {
        const {plugin,vaultHandlers,FakeRenderer}=makeHarness();
        await plugin.onload();
        const original = FakeRenderer.prototype.render;
        await plugin.toggle("A.md");
        const plugins = plugin.app.plugins.plugins;
        delete plugins.dataview;
        vaultHandlers["layout-change"]();
        assert.equal(FakeRenderer.prototype.render,original);
        const next = makeHarness();
        plugins.dataview = next.plugin.app.plugins.plugins.dataview;
        vaultHandlers["layout-change"]();
        await plugin.commandQueue;
        const block = new next.FakeRenderer("A.md");
        await block.render(); await block.render();
        assert.equal(block.renders,1);
        delete plugins.dataview;
        await plugin.toggle("A.md");
        assert.equal(plugin.frozen.size,0);
        plugin.onunload();
    });

    await test("rejects unsupported major/minor Dataview version unless opted in, and rejects broken renderer shape", async () => {
        const h1 = makeHarness({ version: "0.6.0" });
        await h1.plugin.onload();
        await assert.rejects(() => h1.plugin.connect(), /outside the default 0\.5\.x range/);
        h1.plugin.allowUntestedVersions = true;
        await h1.plugin.connect();
        assert.ok(h1.plugin.patch);
        h1.plugin.onunload();

        const h2 = makeHarness({ version: "0.5.70", validShape: false });
        await h2.plugin.onload();
        await assert.rejects(() => h2.plugin.connect(), /does not match the expected shape/);
        h2.plugin.onunload();
    });

    await test("tracks rename and delete events and restores prototype on unload", async () => {
        const { plugin, FakeRenderer, vaultHandlers } = makeHarness();
        const originalRender = FakeRenderer.prototype.render;
        await plugin.onload();
        await plugin.toggle("Folder/Note.md");
        assert.notEqual(FakeRenderer.prototype.render, originalRender);

        await vaultHandlers.rename({ path: "Renamed/Note.md" }, "Folder/Note.md");
        assert.deepEqual(Array.from(plugin.frozen), ["Renamed/Note.md"]);

        await vaultHandlers.delete({ path: "Renamed/Note.md" });
        assert.deepEqual(Array.from(plugin.frozen), []);

        plugin.onunload();
        assert.equal(FakeRenderer.prototype.render, originalRender);
    });

    await test("setting tab lists frozen notes and supports resume and resume all", async () => {
        const { plugin } = makeHarness({ stored: { frozen: ["B.md", "A.md"], allowUntestedVersions: false } });
        await plugin.onload();
        assert.ok(plugin.settingTab);
        plugin.settingTab.display();
        const resumeButtons = plugin.settingTab.containerEl.items.flatMap(i => i.buttons).filter(b => b.text === "Resume");
        assert.equal(resumeButtons.length, 2);
        await resumeButtons[0].cb();
        assert.deepEqual(Array.from(plugin.frozen), ["B.md"]);

        const resumeAllBtn = plugin.settingTab.containerEl.items.flatMap(i => i.buttons).find(b => b.text === "Resume all");
        assert.ok(resumeAllBtn);
        await resumeAllBtn.cb();
        assert.deepEqual(Array.from(plugin.frozen), []);
        plugin.onunload();
    });

    console.log(`${passed} dataview-note-freeze tests passed`);
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
