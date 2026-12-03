import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { resolve } from 'node:path';
import { course } from './src/data/course';
import { LESSON_FILES } from './src/pages/learn/lessonFiles';
import { PAID_FILES, type Tier } from './src/content/paidFiles';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const norm = (p: string) => resolve(p).replace(/\\/g, '/').toLowerCase();
const RANK: Record<Tier, number> = { free: 0, basic: 1, premium: 2 };

/**
 * Content protection, step 1 (build time).
 * Every paid content file becomes its own JS file in dist/assets. We write dist/content-gates.json:
 * { "assets/WhileLoop-abc.js": "basic", ... }. The server reads it and sends such a file only to a
 * student whose plan includes it (or to everyone while "Paid content" is off).
 * The build FAILS if paid content would end up in a file that every visitor downloads.
 */
function contentGates(): Plugin {
  return {
    name: 'step2code-content-gates',
    apply: 'build',
    generateBundle(_options, bundle) {
      const tierOf = new Map<string, Tier>();
      for (const m of course)
        m.lessons.forEach((l, i) => {
          const f = LESSON_FILES[l.slug];
          if (f) tierOf.set(norm(resolve(ROOT, `src/pages/learn/lessons/${f.file}.tsx`)), i === 0 ? 'free' : (m.plan ?? 'basic'));
        });
      for (const [file, tier] of Object.entries(PAID_FILES)) tierOf.set(norm(resolve(ROOT, file)), tier);

      const gates: Record<string, Tier> = {};
      const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
      for (const chunk of chunks) {
        let need: Tier = 'free';
        for (const id of Object.keys(chunk.modules)) {
          const t = tierOf.get(norm(id.split('?')[0]));
          if (t && RANK[t] > RANK[need]) need = t;
        }
        if (need === 'free') continue;
        if (chunk.isEntry || !chunk.isDynamicEntry)
          this.error(`Paid content would be in ${chunk.fileName}, a file every visitor downloads. Load it with import() only.`);
        gates[chunk.fileName] = need;
      }
      // a free file must never need a paid file to work
      for (const chunk of chunks) {
        const own = gates[chunk.fileName] ?? 'free';
        for (const dep of chunk.imports)
          if (gates[dep] && RANK[gates[dep]] > RANK[own]) this.error(`${chunk.fileName} imports paid file ${dep}: paid content would leak to free users.`);
      }
      const missing = [...tierOf].filter(([, t]) => t !== 'free').filter(([id]) => !chunks.some((c) => Object.keys(c.modules).some((m) => norm(m.split('?')[0]) === id)));
      if (missing.length) this.warn(`${missing.length} paid file(s) are not used in the build: ${missing.map(([id]) => id.split('/src/')[1]).join(', ')}`);

      this.emitFile({ type: 'asset', fileName: 'content-gates.json', source: JSON.stringify(gates, null, 1) });
      const count = (t: Tier) => Object.values(gates).filter((x) => x === t).length;
      console.log(`\n🔒 content gates: ${count('basic')} Basic files, ${count('premium')} Premium files (dist/content-gates.json)`);
    },
  };
}

export default defineConfig({
  plugins: [react(), contentGates()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // the Node backend (server/index.mjs) answers /api/*
    proxy: { '/api': 'http://localhost:8787' },
  },
});
