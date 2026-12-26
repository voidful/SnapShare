// Smoke test both published paths without writing to a developer's normal build/.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const vite = fileURLToPath(new URL('bin/vite.js', import.meta.resolve('vite/package.json')));
const scratch = await mkdtemp(join(tmpdir(), 'snapshare-'));
try {
    for (const [profile, base] of [['pages', '/SnapShare/'], ['root', '/']]) {
        const out = join(scratch, profile);
        const env = { ...process.env, BUILD_PATH: out };
        if (profile === 'pages') delete env.PUBLIC_URL;
        else env.PUBLIC_URL = base;
        execFileSync(process.execPath, [vite, 'build'], { env, stdio: 'inherit' });
        const html = await readFile(join(out, 'index.html'), 'utf8');
        assert.doesNotMatch(html, /%PUBLIC_URL%|%BASE_URL%/);
        const files = Array.from(html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g), m => m[1]);
        assert(files.some(file => file.endsWith('.js')));
        assert(files.some(file => file.endsWith('.css')));
        for (const file of files) {
            assert(file.startsWith(base), file);
            assert((await stat(join(out, file.slice(base.length)))).isFile(), file);
        }
        console.log(`Checked ${files.length} linked files for ${base}`);
    }
} finally {
    await rm(scratch, { recursive: true, force: true });
}
