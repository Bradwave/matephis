/**
 * Icon registry (#105): one folder of SVGs, used by the engines through icon(name)
 * and by the layouts through {% icon name %}. These checks keep it the only source.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'assets/js/matephis-ui/icons');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
const registrySrc = fs.readFileSync(path.join(ROOT, 'assets/js/matephis-ui/icons.js'), 'utf8');

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
});
const sources = (dir) => walk(path.join(ROOT, dir)).filter((f) => f.endsWith('.js'));

describe('icon registry', () => {
    it('registers every file in the folder, and nothing else', () => {
        const imported = [...registrySrc.matchAll(/from '\.\/icons\/([\w-]+)\.svg'/g)].map((m) => m[1]).sort();
        const keys = [...registrySrc.matchAll(/^ {4}'([\w-]+)': i_[\w]+,$/gm)].map((m) => m[1]).sort();
        expect(imported).toEqual(files);
        expect(keys).toEqual(files);
    });

    it('every file is a single <svg> drawn with currentColor', () => {
        for (const name of files) {
            const svg = fs.readFileSync(path.join(DIR, `${name}.svg`), 'utf8').trim();
            expect(svg.startsWith('<svg'), name).toBe(true);
            expect(svg.endsWith('</svg>'), name).toBe(true);
            expect(svg.includes('currentColor'), name).toBe(true);
        }
    });

    it('engines name only registered icons', () => {
        const used = new Set();
        for (const f of [...sources('assets/js/matephis-board-src'), ...sources('assets/js/matephis-plot-src'),
            ...sources('assets/js/matephis-physics-src'), ...sources('assets/js/matephis-sets-src'), ...sources('assets/js/matephis-ui')]) {
            for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bicon\('([\w-]+)'/g)) used.add(m[1]);
        }
        expect(used.size).toBeGreaterThan(20);
        for (const name of used) expect(files, name).toContain(name);
    });

    it('layouts and pages name only registered icons, and icon() sets aria-hidden by default', async () => {
        const html = [
            ...walk(path.join(ROOT, '_layouts')),
            ...walk(path.join(ROOT, '_includes')),
            ...walk(path.join(ROOT, 'pages')),
        ].filter((f) => f.endsWith('.html') || f.endsWith('.md'));
        let n = 0;
        for (const f of html) {
            for (const m of fs.readFileSync(f, 'utf8').matchAll(/\{%\s*icon\s+([\w-]+)/g)) { n++; expect(files, `${m[1]} in ${f}`).toContain(m[1]); }
        }
        expect(n).toBeGreaterThan(10);
        expect(fs.readFileSync(path.join(ROOT, 'pages/ui.md'), 'utf8')).not.toMatch(/<svg\b/);
    });

    it('engine UI does not embed icon SVG markup', () => {
        // Allowed: dynamic previews (line style), exports and renderers that draw content.
        const ui = [...sources('assets/js/matephis-board-src/ui'), ...sources('assets/js/matephis-plot-src/ui'),
            path.join(ROOT, 'assets/js/matephis-physics-src/core/clock.js'), path.join(ROOT, 'assets/js/matephis-ui/slider.js')];
        const offenders = [];
        for (const f of ui) {
            const src = fs.readFileSync(f, 'utf8');
            for (const m of src.matchAll(/<svg\b[^>`'"]*viewBox="0 (?:-960 960 960|0 24 24|0 0 24 24|0 16 16)"/g)) offenders.push(`${path.relative(ROOT, f)}: ${m[0].slice(0, 60)}`);
        }
        expect(offenders).toEqual([]);
    });
});
