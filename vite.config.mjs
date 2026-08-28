import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { defineConfig, loadEnv } from 'vite';
import template from 'lodash/template';

// Splices the legacy jQuery/Backbone code (and build-time compiled
// templates, mirroring grunt-contrib-jst) into the entry module's body so
// everything shares one scope, exactly like the original Grunt concat.
function wfpLegacy(root) {
    const legacyFiles = [
        'vendor/jquery.animate-colors.js', // expects global jQuery, set above
        'vendor/Adjustable.js',
        'src/Setup.js',
        'src/Helpers.js',
        'src/Modules/Stylesheet.js',
        'src/Modules/Fonts.js',
        'src/Models/Style.js',
        'src/Collections/StyleList.js',
        'src/Views/PickerView.js',
        'src/Views/StyleView.js',
        'src/Views/ChildViews/FontMenu.js',
        'src/Initialize.js',
    ];
    const read = (f) => readFileSync(resolve(root, f), 'utf8');

    function legacyCode(env) {
        const templates = ['Font', 'Picker', 'Style', 'Weights']
            .map((name) => {
                const source = read(`src/Templates/${name}.tmpl`);
                const compiled = template(source, { variable: 'obj' });
                return `WFP.Templates.${name} = ${compiled.source};`;
            })
            .join('\n');
        // Vite's import.meta.env replacement doesn't reach spliced-in code.
        const key = JSON.stringify(env.VITE_GFONTS_API_KEY || '');
        return [
            read('vendor/jquery.animate-colors.js'),
            read('vendor/Adjustable.js'),
            read('src/Setup.js'),
            read('src/Helpers.js'),
            `WFP.Templates = {};\n${templates}`,
            ...legacyFiles.slice(4).map(read),
        ]
            .join('\n;\n')
            .replace(/import\.meta\.env\.VITE_GFONTS_API_KEY/g, () => key);
    }

    let env = {};

    return {
        name: 'wfp-legacy',
        configResolved(resolved) {
            env = loadEnv(resolved.mode, resolved.root, '');
        },
        buildStart() {
            for (const f of [...legacyFiles, 'src/Templates/Font.tmpl', 'src/Templates/Picker.tmpl', 'src/Templates/Style.tmpl', 'src/Templates/Weights.tmpl']) {
                this.addWatchFile(resolve(root, f));
            }
        },
        transform(code, id) {
            if (!id.endsWith('src/main.js')) return;
            // Function replacer: legacy code may contain `$` patterns.
            return { code: code.replace('/* WFP_LEGACY */', () => legacyCode(env)), map: null };
        },
        generateBundle(_, bundle) {
            // lib.cssFileName is Vite 6+, so rename the CSS asset here.
            const cssName = Object.keys(bundle).find((f) => f.endsWith('.css'));
            if (cssName && cssName !== 'WFP.css') {
                bundle[cssName].fileName = 'WFP.css';
                bundle['WFP.css'] = bundle[cssName];
                delete bundle[cssName];
            }
        },
        writeBundle() {
            // Regenerate bookmarklets after every build, including --watch.
            // (closeBundle only fires when the watcher exits.)
            spawnSync('node', [resolve(root, 'scripts/build-bookmarklet.mjs')], {
                stdio: 'inherit',
            });
            // Serve the demo/landing page at the site root (dev and Pages).
            // Inject the freshly-built hosted bookmarklet so the install link
            // always matches the deployed bundle.
            const bookmarkletSrc = readFileSync(resolve(root, 'bookmarklet.js'), 'utf8').trim();
            const html = readFileSync(resolve(root, 'index.html'), 'utf8')
                .replace('__BOOKMARKLET_SRC__', () => bookmarkletSrc);
            writeFileSync(resolve(root, 'dist/index.html'), html);
        },
    };
}

// appType:'custom' disables Vite's HTML handling entirely, so the dev
// harness at / would 404. Serve it only for the exact harness path.
function harnessIndex(root) {
    return {
        name: 'wfp-harness-index',
        configureServer(server) {
            return () => {
                server.middlewares.use((req, res, next) => {
                    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
                    const url = req.url.split('?')[0];
                    if (url !== '/' && url !== '/index.html') return next();
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'text/html; charset=utf-8');
                    res.end(readFileSync(resolve(root, 'index.html')));
                });
            };
        },
    };
}

export default defineConfig({
    // Serves the watched build output so the dev bookmarklet always runs the
    // real production bundle (legacy globals need the flattened scope).
    publicDir: 'dist',
    server: {
        port: 5173,
        strictPort: true,
        cors: true,
	allowedHosts: true,
    },
    // Don't fall back missing files to index.html — a bookmarklet
    // loading a not-yet-built JS file should 404 loudly, not get HTML.
    appType: 'custom',
    plugins: [harnessIndex(process.cwd())],
    build: {
        outDir: 'dist',
        // Don't wipe on every watched rebuild — it makes the dev server 404
        // (and silently serve index.html as JS) for seconds at a time.
        emptyOutDir: false,
        copyPublicDir: false,
        lib: {
            entry: 'src/main.js',
            name: 'WFP',
            formats: ['iife'],
            fileName: () => 'WFP.full.min.js',
            cssFileName: 'WFP',
        },
        cssCodeSplit: false,
        rollupOptions: {
            plugins: [wfpLegacy(process.cwd())],
        },
    },
});
