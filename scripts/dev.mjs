#!/usr/bin/env node
// Runs `vite build --watch` alongside the dev server that serves dist/.
import { spawn, spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

// Extra CLI args (e.g. `pnpm dev --host`) forward to the vite server only.
const extraArgs = process.argv.slice(2);

const procs = [];

function run(name, args) {
    const proc = spawn('pnpm', ['exec', ...args], { stdio: 'inherit' });
    proc.on('exit', (code) => {
        console.log(`[dev] ${name} exited (${code})`);
        shutdown(code ?? 0);
    });
    procs.push(proc);
    return proc;
}

function shutdown(code = 0) {
    for (const p of procs) p.kill();
    process.exit(code);
}

function regenerateBookmarklets() {
    const res = spawnSync('node', [resolve(root, 'scripts/build-bookmarklet.mjs')], {
        stdio: 'inherit',
    });
    if (res.error) console.error('[dev] bookmarklet regeneration failed:', res.error);
}

run('build', ['vite', 'build', '--watch']);
run('server', ['vite', ...extraArgs]);

// vite build --watch empties dist/ on every rebuild but doesn't re-run
// post-build steps, so regenerate the bookmarklet artifacts ourselves.
// Poll instead of fs.watch: emptyOutDir recreates dist/, killing watches.
let lastMtime = 0;
setInterval(() => {
    try {
        const { mtimeMs } = statSync(resolve(root, 'dist/WFP.full.min.js'));
        if (mtimeMs !== lastMtime) {
            lastMtime = mtimeMs;
            regenerateBookmarklets();
        }
    } catch {
        // bundle not written yet
    }
}, 1000);

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
