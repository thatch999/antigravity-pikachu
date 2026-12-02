import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mascotPath = path.resolve(__dirname, '../assets/pikachu-neon-mascot.png');
const distDir = path.join(__dirname, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// 1. Bundle frontend app.js (with @modelcontextprotocol/ext-apps) into inline script
const uiResult = await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/app.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  write: false,
  target: 'es2022',
});
const bundledJs = uiResult.outputFiles[0].text;

// 2. Inline cute Neon Pikachu mascot PNG as base64 data URI (CSP-safe!)
const mascotBase64 = fs.readFileSync(mascotPath).toString('base64');
const mascotDataUri = `data:image/png;base64,${mascotBase64}`;

// 3. Produce self-contained app.html
const template = fs.readFileSync(path.join(__dirname, 'src/template.html'), 'utf8');
const finalHtml = template
  .replace('__PIKACHU_MASCOT_DATA_URI__', mascotDataUri)
  .replace('__APP_BUNDLE_JS__', () => bundledJs);

fs.writeFileSync(path.join(distDir, 'app.html'), finalHtml, 'utf8');

// 4. Bundle MCP server into a standalone server.mjs
await esbuild.build({
  entryPoints: [path.join(__dirname, 'server.mjs')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: path.join(distDir, 'server.mjs'),
  banner: {
    js: "import { createRequire as __pikaCreateRequire } from 'node:module'; const require = __pikaCreateRequire(import.meta.url);",
  },
});

console.log('Built dist/app.html and dist/server.mjs successfully!');
console.log('app.html size:', (Buffer.byteLength(finalHtml) / 1024).toFixed(1), 'KB');
