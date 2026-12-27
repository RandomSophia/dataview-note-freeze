"use strict";

const SUPPORTED_MINOR = { major: 0, minor: 5 };

function parseSemver(version) {
    const match = String(version || "").trim().match(/^(\d+)\.(\d+)\.(\d+)/u);
    if (!match) return null;
    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3]),
    };
}

function isSupportedDataviewVersion(version, allowUntested = false) {
    if (allowUntested) return true;
    const parsed = parseSemver(version);
    if (!parsed) return false;
    return parsed.major === SUPPORTED_MINOR.major && parsed.minor === SUPPORTED_MINOR.minor;
}

function normalizeFrozenPaths(paths) {
    if (!Array.isArray(paths)) return [];
    const cleaned = paths
        .filter(item => typeof item === "string")
        .map(item => item.trim())
        .filter(Boolean);
    return [...new Set(cleaned)].sort((a, b) => a.localeCompare(b));
}

function remapPathOnRename(paths, oldPath, newPath) {
    const prefix = oldPath + "/";
    let changed = false;
    const next = [];
    for (const value of paths) {
        if (value === oldPath) {
            next.push(newPath);
            changed = true;
        } else if (value.startsWith(prefix)) {
            next.push(newPath + value.slice(oldPath.length));
            changed = true;
        } else {
            next.push(value);
        }
    }
    return { changed, paths: normalizeFrozenPaths(next) };
}

function removePathOnDelete(paths, deletedPath) {
    const prefix = deletedPath + "/";
    const next = [];
    let changed = false;
    for (const value of paths) {
        if (value === deletedPath || value.startsWith(prefix)) {
            changed = true;
            continue;
        }
        next.push(value);
    }
    return { changed, paths: normalizeFrozenPaths(next) };
}

function hasCompatibleRendererShape(renderer, probeOrigin) {
    if (!renderer || typeof renderer !== "object") return false;
    const prototype = Object.getPrototypeOf(renderer);
    return renderer.origin === probeOrigin
        && typeof prototype?.render === "function"
        && typeof renderer.maybeRefresh === "function"
        && typeof renderer.lastReload === "number";
}

module.exports = {
    parseSemver,
    isSupportedDataviewVersion,
    normalizeFrozenPaths,
    remapPathOnRename,
    removePathOnDelete,
    hasCompatibleRendererShape,
};
