// Dados dos apps no servidor do hub. Cada gravação informa a versão que leu;
// se outra pessoa gravou no meio, a operação é refeita sobre os dados novos.
type Doc<T> = { v: number; dados: T | null };
async function pedir(url: string, opts: RequestInit = {}): Promise<Response> {
  let r: Response;
  try { r = await fetch(url, { credentials: 'same-origin', ...opts, headers: { 'X-Hub': '1', ...(opts.headers || {}) } }); }
  catch { throw new Error('Sem conexão com o hub. A alteração não foi salva.'); }
  if (r.status === 401) { location.href = '/entrar'; throw new Error('Entre de novo no hub.'); }
  return r;
}
// A hospedagem não aceita corpos acima de ~16 KB: compacta e, se preciso, manda em partes.
const LIMITE = 12000;
async function enviar(url: string, b: Blob, tipo: string): Promise<Response> {
  if (b.size <= LIMITE) return pedir(url, { method: 'POST', headers: { 'Content-Type': tipo }, body: b });
  let gz = '';
  if (tipo === 'application/json' && typeof CompressionStream !== 'undefined') {
    b = await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(); gz = ':gz';
  }
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  const total = Math.ceil(b.size / LIMITE);
  let prox = 0;
  await Promise.all(Array.from({ length: Math.min(5, total) }, async () => {
    while (prox < total) {
      const n = prox++, p = b.slice(n * LIMITE, (n + 1) * LIMITE);
      for (let i = 1; ; i++) {
        const r = await pedir(`/api/parte/${id}/${n}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-Tamanho': String(p.size) }, body: p });
        if (r.ok) break;
        if (i === 3) return Promise.reject(await falha(r));
      }
    }
  }));
  return pedir(url, { method: 'POST', headers: { 'X-Partes': `${id}:${total}${gz}` } });
}
async function falha(r: Response) {
  const j = await r.json().catch(() => null);
  return new Error(`O hub não conseguiu salvar: ${j?.erro || 'erro ' + r.status}`);
}
export async function ler<T>(app: string): Promise<Doc<T>> {
  const r = await pedir('/api/dados/' + app);
  if (!r.ok) throw new Error('Não consegui ler os dados do hub.');
  return r.json();
}
/** Grava; devolve a nova versão, ou null se os dados mudaram enquanto isso. */
export async function gravar<T>(app: string, v: number, dados: T): Promise<number | null> {
  const r = await enviar('/api/dados/' + app, new Blob([JSON.stringify({ v, dados })]), 'application/json');
  if (r.status === 409) return null;
  if (!r.ok) throw await falha(r);
  return (await r.json()).v;
}
/** Quem entrou no hub: { login, nome }. */
export async function quemSou(): Promise<{ login: string; nome: string }> {
  const r = await pedir('/api/eu');
  if (!r.ok) throw new Error('Não consegui saber quem entrou no hub.');
  return r.json();
}
const fila: Record<string, Promise<unknown>> = {};
export function mudar<T>(app: string, inicial: () => T, fn: (d: T) => void): Promise<T> {
  const p = (fila[app] || Promise.resolve()).catch(() => {}).then(async () => {
    for (let i = 0; i < 8; i++) {
      const a = await ler<T>(app);
      const d = a.dados ?? inicial();
      fn(d);
      if (await gravar(app, a.v, d) != null) return d;
    }
    throw new Error('Muita gente salvando ao mesmo tempo. Tente de novo.');
  });
  fila[app] = p;
  return p;
}
export async function enviarFoto(b: Blob): Promise<string> {
  const r = await enviar('/api/foto', b, 'image/jpeg');
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || 'Não consegui enviar a foto.');
  return j.uri;
}
export const apagarFoto = (uri: string) => { if (uri.startsWith('/api/foto/')) pedir(uri, { method: 'DELETE' }).catch(() => {}); };
if (typeof window !== 'undefined') window.addEventListener('unhandledrejection', e => { if (e.reason?.message?.includes('hub')) window.alert(e.reason.message); });
