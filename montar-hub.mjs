// Gera a versão do hub: npm install && node montar-hub.mjs
// Resultado em dist/, para copiar para hub_privado/apps/treino no servidor.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
fs.rmSync('dist', { recursive: true, force: true });
execSync('npx expo export -p web', { stdio: 'inherit', env: { ...process.env, CI: '1' } });
const cabeca = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><link rel="stylesheet" href="/apps.css"><link rel="manifest" href="/hub.webmanifest"><link rel="apple-touch-icon" href="/hub-192.png">';
let t = fs.readFileSync('dist/index.html', 'utf8');
t = t.replace(/<meta name="viewport"[^>]*>/g, '').replace('</head>', cabeca + '</head>').replace('<html lang="en">', '<html lang="pt-BR">')
  .replace(/<body[^>]*>/, '<body class="expo"><nav class="hub-barra"><a href="/">← Hub</a></nav>');
fs.writeFileSync('dist/index.html', t);
// Só estes três pesos da fonte são usados.
for (const f of fs.readdirSync('dist', { recursive: true })) if (f.endsWith('.ttf') && !/Archivo_(400Regular|700Bold|800ExtraBold)\./.test(f)) fs.rmSync(path.join('dist', f));
console.log('Pronto: dist/');
