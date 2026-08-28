#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = resolve(root, 'dist');

// 1. Hosted-loader bookmarklet (same semantics as the original).
// Default base points at this repo's GitHub Pages site; override with
// WFP_BASE_URL when hosting elsewhere.
const DEFAULT_BASE = '//djsnipa1.github.io/google-font-bookmarklet/';
const base = process.env.WFP_BASE_URL || DEFAULT_BASE;
const loader = `javascript:(function(){
    var WFP = window.WFP = window.WFP || {},
        protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    WFP.bookmarklet = 4;
    WFP.Picker && WFP.Picker.show();
    if (WFP.attached || WFP.Picker) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = protocol + '${base}WFP.css';
    document.head.appendChild(link);
    var script = document.createElement('script');
    script.src = protocol + '${base}WFP.full.min.js';
    document.head.appendChild(script);
    WFP.attached = true;
})();`;
writeFileSync(resolve(root, 'bookmarklet.js'), loader);

// 2. Dev-loader bookmarklet (tiny, loads real assets from the dev server).
//    The hosted loader is the tiny release artifact; this one only works
//    while the dev server is running.
const devLoader = `javascript:(function(){
    var WFP = window.WFP = window.WFP || {};
    WFP.bookmarklet = 4;
    WFP.Picker && WFP.Picker.show();
    if (WFP.attached || WFP.Picker) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'http://localhost:5173/WFP.css';
    document.head.appendChild(link);
    var script = document.createElement('script');
    script.src = 'http://localhost:5173/WFP.full.min.js';
    document.head.appendChild(script);
    WFP.attached = true;
})();`;
writeFileSync(resolve(dist, 'bookmarklet-dev.txt'), devLoader + '\n');

console.log('Built bookmarklets:');
console.log(`  bookmarklet.js               (hosted loader -> ${base})`);
console.log('  dist/bookmarklet-dev.txt     (tiny loader -> http://localhost:5173/)');
if (process.env.WFP_BASE_URL) {
    console.log('  (WFP_BASE_URL override in effect)');
}
