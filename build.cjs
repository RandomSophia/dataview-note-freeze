"use strict";

const fs = require("node:fs");
const path = require("node:path");

const read = name => fs.readFileSync(path.join(__dirname, "src", name + ".js"), "utf8");
const coreCode = read("core").replace(/^"use strict";\s*/u, "");
const mainCode = read("main");
const marker = 'const core = require("./core");';
if (!mainCode.includes(marker)) {
    throw Error("Could not find core require marker in src/main.js");
}
const bundle = mainCode.replace(
    marker,
    () => `const core = (() => { const module = { exports: {} };\n${coreCode}\nreturn module.exports; })();`
);
fs.writeFileSync(path.join(__dirname, "main.js"), bundle);
