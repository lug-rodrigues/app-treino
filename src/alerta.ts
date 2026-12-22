// Alert do React Native não funciona no navegador: aqui vira uma caixa de diálogo.
type B = { text?: string; style?: string; onPress?: () => void };
export const Alert = {
  alert(titulo: string, msg?: string, botoes: B[] = [{ text: 'OK' }], opts?: { onDismiss?: () => void; cancelable?: boolean }) {
    const d = document.createElement('dialog');
    d.style.cssText = 'border:0;border-radius:14px;padding:20px;max-width:min(360px,calc(100vw - 32px));font:16px/1.45 system-ui,sans-serif;color:#1c1d1f;background:#fff';
    const t = document.createElement('b'); t.textContent = titulo; t.style.fontSize = '18px'; d.append(t);
    if (msg) { const p = document.createElement('p'); p.textContent = msg; p.style.margin = '8px 0 0'; d.append(p); }
    const l = document.createElement('div'); l.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:18px'; d.append(l);
    const cancelar = botoes.find(b => b.style === 'cancel');
    const fechar = (b?: B) => { d.close(); d.remove(); b?.onPress ? b.onPress() : opts?.onDismiss?.(); };
    for (const b of botoes) {
      const x = document.createElement('button'); x.textContent = b.text || 'OK';
      x.style.cssText = `font:inherit;font-weight:600;border-radius:8px;padding:9px 14px;cursor:pointer;border:1px solid #cfcfcf;background:${b.style === 'destructive' ? '#b42318;color:#fff' : '#fff;color:#1c1d1f'}`;
      x.onclick = () => fechar(b); l.append(x);
    }
    d.addEventListener('cancel', e => { e.preventDefault(); fechar(cancelar); });
    document.body.append(d); d.showModal();
  },
};
