import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Archivo_400Regular, Archivo_700Bold, Archivo_800ExtraBold } from '@expo-google-fonts/archivo';
import { PLANS, CARDIO, CTYPES } from './src/data';
import { CARGA, info, alternativas, total, musculos, MET_MUSCULACAO, metCardio, kcal } from './src/catalogo';
import Figure from './src/Figure';
import { ler, mudar, quemSou } from './src/hub';

// Tudo do app fica num documento do hub: { logs: [...], config: { lucas: { peso, barras: { exercício: kg } } } }
const mudarDados = fn => mudar('treino', () => ({ logs: [] }), d => { d.logs = d.logs || []; d.config = d.config || {}; fn(d); });

const LIGHT = { bg: '#ffffff', ink: '#111111', soft: '#f2f2f2', line: '#dcdcdc', mute: '#666666', red: '#e4002b' };
const DARK = { bg: '#0e0e0e', ink: '#f2f2f2', soft: '#1c1c1c', line: '#333333', mute: '#9a9a9a', red: '#e4002b' };
const F = { r: 'Archivo_400Regular', b: 'Archivo_700Bold', x: 'Archivo_800ExtraBold' };

const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const fmtDate = s => { const [, m, d] = String(s).split('-'); return d + '/' + m; };
const num = v => v.replace(',', '.').trim();
const fmtKg = v => Math.round(v * 10) / 10;
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Qual treino é de quem entrou: pelo login ou pelo primeiro nome.
function planoDe(me) {
  if (!me) return null;
  const chaves = [semAcento(me.login), semAcento((me.nome || '').split(' ')[0])];
  return Object.keys(PLANS).find(k => (PLANS[k].logins || []).some(l => chaves.includes(l))) || null;
}

async function load(key, fallback) {
  try { const v = await AsyncStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function keep(key, value) { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); }

function cardioText(l) {
  const c = (l.items && l.items[0]) || {};
  return [c.ex, c.min ? c.min + ' min' : '', c.km ? c.km + ' km' : ''].filter(Boolean).join(' · ');
}
// Como uma série aparece em "Última": no mesmo formato em que se anota.
function serieTxt(it, x) {
  const carga = it.carga || info(it.ex).carga;
  if (carga === 'corpo' || !x.kg) return String(x.reps || '–');
  const un = carga === 'barra' ? '/lado' : carga === 'halteres' ? ' cada' : 'kg';
  return `${x.kg}${un}×${x.reps || '–'}`;
}
const volume = it => it.sets.reduce((b, x) => b + (x.total ?? (+x.kg || 0)) * (+x.reps || 0), 0);

export default function App() {
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}

function Main() {
  const c = useColorScheme() === 'dark' ? DARK : LIGHT;
  const s = useMemo(() => makeStyles(c), [c]);
  const [fontsOk] = useFonts({ Archivo_400Regular, Archivo_700Bold, Archivo_800ExtraBold });

  const [ready, setReady] = useState(false);
  const [me, setMe] = useState(null);          // quem entrou no hub
  const [meErro, setMeErro] = useState(false); // hub sem /api/eu: mostra a escolha de pessoa
  const [user, setUser] = useState('lucas');
  const [day, setDay] = useState({});
  const [drafts, setDrafts] = useState({});
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({});
  const [msg, setMsg] = useState('');
  const [sure, setSure] = useState(null);
  const [trocando, setTrocando] = useState(null);
  const [evo, setEvo] = useState(null); // dias do app Evolução de quem entrou (null: sem acesso)
  const scroller = useRef(null);

  const usar = d => { if (d) { setLogs(d.logs || []); setConfig(d.config || {}); } };
  const lerEvo = () => ler('evolucao').then(d => setEvo(d.dados?.days || {})).catch(() => {});

  useEffect(() => {
    (async () => {
      const st = await load('treino.state', {});
      setDay(st.day || {});
      setDrafts(st.drafts || {});
      const [d, eu] = await Promise.all([ler('treino'), quemSou().catch(() => null)]);
      usar(d.dados);
      if (eu) {
        setMe(eu);
        const k = planoDe(eu);
        if (k) { setUser(k); await lerEvo(); }
      } else {
        setMeErro(true);
        setUser(PLANS[st.user] ? st.user : 'lucas');
      }
      setReady(true);
    })().catch(e => { setMsg(e.message); setReady(true); });
  }, []);
  useEffect(() => { if (ready) keep('treino.state', { user, day, drafts }); }, [ready, user, day, drafts]);

  useEffect(() => {
    const ver = () => { if (!document.hidden) { ler('treino').then(d => usar(d.dados)).catch(() => {}); if (meu) lerEvo(); } };
    document.addEventListener('visibilitychange', ver);
    return () => document.removeEventListener('visibilitychange', ver);
  });

  const meu = me ? planoDe(me) : null;
  const plan = PLANS[user];
  const cfg = config[user] || {};
  const tabs = [...plan.days, CARDIO];
  const nextDay = (() => {
    const mine = logs.filter(l => l.user === user && l.day !== 'CARDIO').sort((a, b) => b.ts - a.ts)[0];
    if (!mine) return plan.days[0];
    const i = plan.days.findIndex(d => d.id === mine.day);
    return plan.days[(i + 1) % plan.days.length];
  })();
  const cur = tabs.find(d => d.id === day[user]) || nextDay;
  const dkey = user + ':' + cur.id;
  const dr = drafts[dkey] || {};

  const setDraft = fn => setDrafts(all => ({ ...all, [dkey]: fn({ ...(all[dkey] || {}) }) }));
  const setEx = (i, fn) => setDraft(d => ({ ...d, inicio: d.inicio || Date.now(), [i]: fn({ ...(d[i] || {}) }) }));
  const setSet = (i, k, field, value) => setEx(i, ex => ({ ...ex, [k]: { ...(ex[k] || {}), [field]: value } }));

  // O exercício do dia: o do plano ou o que ficou no lugar dele.
  const exercicios = cur === CARDIO ? [] : cur.ex.map(([nome, n, reps, fig], i) => {
    const e = dr[i] || {};
    const feito = e.sub || nome;
    const inf = info(feito);
    const barra = inf.carga === 'barra' ? (cfg.barras?.[feito] ?? inf.barra) : 0;
    return { i, nome, feito, n: n + (e.extra || 0), base: n, reps, fig: inf.fig || fig, objeto: inf.objeto, carga: inf.carga, barraNome: inf.barraNome, barra, e };
  });

  function lastFor(exName) {
    const l = logs.filter(x => x.user === user && x.day !== 'CARDIO' && (x.items || []).some(it => it.ex === exName))
      .sort((a, b) => b.ts - a.ts)[0];
    if (!l) return null;
    const it = l.items.find(it => it.ex === exName);
    return fmtDate(l.date) + ': ' + it.sets.map(x => serieTxt(it, x)).join(', ');
  }

  // Duração: do primeiro campo preenchido até agora, a menos que a pessoa corrija.
  const series = exercicios.reduce((a, x) => a + Array.from({ length: x.n }, (_, k) => x.e[k] || {}).filter(v => v.ok || v.reps || v.kg).length, 0);
  const minAuto = (() => {
    if (!dr.inicio) return 0;
    const m = Math.round((Date.now() - dr.inicio) / 60000);
    return m >= 1 && m <= 240 ? m : 0;
  })();
  const minTreino = +dr.dur || minAuto || Math.round(series * 2.5);
  // Peso: a última pesagem no app Evolução; sem ela, o que a pessoa digitou aqui.
  const pesoEvo = (() => {
    if (!meu || !evo) return null;
    const d = Object.keys(evo).filter(k => k <= today() && +evo[k].peso > 0).sort().pop();
    return d ? { kg: +evo[d].peso, date: d } : null;
  })();
  const peso = pesoEvo ? pesoEvo.kg : +cfg.peso || 0;
  const kcalTreino = kcal(MET_MUSCULACAO, peso, minTreino);
  const kcalCardio = cur === CARDIO ? kcal(metCardio(dr.tipo, dr.min, dr.km), peso, +dr.min) : 0;

  // O que um treino soma no dia do Evolução, e como desfazer ao apagar.
  async function somarNoEvo(entry, sinal) {
    const a = entry.evo;
    let novos = [];
    await mudar('evolucao', () => ({}), d => {
      d.days = d.days || {};
      const dia = { ...(d.days[entry.date] || {}) };
      for (const k of ['series', 'exKcal', 'cardio', 'caminhada']) {
        if (!a[k]) continue;
        const v = (+dia[k] || 0) + sinal * a[k];
        if (v > 0) dia[k] = v; else delete dia[k];
      }
      const g = dia.grupos || [];
      if (sinal > 0) { novos = (a.grupos || []).filter(x => !g.includes(x)); if (novos.length) dia.grupos = [...g, ...novos]; }
      else { const r = g.filter(x => !(a.novos || []).includes(x)); if (r.length) dia.grupos = r; else delete dia.grupos; }
      if (Object.keys(dia).length) d.days[entry.date] = dia; else delete d.days[entry.date];
      setEvo(d.days);
    });
    return novos;
  }

  function pickUser(u) { setUser(u); setMsg(''); setSure(null); setTrocando(null); scroller.current?.scrollTo({ y: 0, animated: false }); }
  function pickDay(id) { setDay(d => ({ ...d, [user]: id })); setMsg(''); setTrocando(null); scroller.current?.scrollTo({ y: 0, animated: false }); }

  function salvarConfig(fn) {
    setConfig(cf => { const a = { ...cf, [user]: { ...(cf[user] || {}) } }; fn(a[user]); return a; });
    mudarDados(d => { d.config[user] = d.config[user] || {}; fn(d.config[user]); }).then(usar).catch(e => setMsg(e.message));
  }
  function mudarBarra(nome, v) { setConfig(cf => ({ ...cf, [user]: { ...cfg, barras: { ...(cfg.barras || {}), [nome]: v } } })); }

  const salvando = useRef(false);
  async function save() {
    if (salvando.current) return;
    let items, extra = {};
    if (cur === CARDIO) {
      if (!dr.tipo) return setMsg('Escolha qual cardio você fez.');
      if (!dr.min) return setMsg('Preencha o tempo em minutos.');
      items = [{ ex: dr.tipo, min: dr.min, km: dr.km || '', obs: (dr.obs || '').slice(0, 200) }];
      extra = { min: +dr.min, kcal: kcalCardio || undefined };
    } else {
      items = exercicios.map(x => {
        const it = {
          ex: x.feito, carga: x.carga,
          sets: Array.from({ length: x.n }, (_, k) => x.e[k] || {})
            .filter(v => v.ok || v.reps || v.kg)
            .map(v => ({ kg: v.kg || '', reps: v.reps || '', total: fmtKg(total(x.carga, v.kg, x.barra)) })),
        };
        if (x.feito !== x.nome) it.no_lugar_de = x.nome;
        if (x.carga === 'barra') it.barra = +x.barra || 0;
        return it;
      }).filter(it => it.sets.length);
      if (!items.length) return setMsg('Preencha ou marque pelo menos uma série.');
      extra = { min: minTreino, kcal: kcalTreino || undefined };
    }
    const entry = { id: user + '-' + Date.now(), user, day: cur.id, date: today(), ts: Date.now(), items, ...extra };
    salvando.current = true; setMsg('Salvando…');
    // Leva para o dia do Evolução: séries, gasto, minutos de cardio e grupos treinados.
    let aviso = '';
    if (meu && evo) {
      entry.evo = cur === CARDIO
        ? { exKcal: extra.kcal || 0, [dr.tipo === 'Caminhada' ? 'caminhada' : 'cardio']: +dr.min }
        : { series: items.reduce((a, it) => a + it.sets.length, 0), exKcal: extra.kcal || 0, grupos: [...new Set(items.flatMap(it => musculos(it.ex)))] };
      try { entry.evo.novos = await somarNoEvo(entry, 1); }
      catch { delete entry.evo; aviso = ' · não consegui levar para o Evolução'; }
    }
    try { usar(await mudarDados(d => { d.logs.push(entry); })); }
    catch (e) { if (entry.evo) somarNoEvo(entry, -1).catch(() => {}); return setMsg(e.message); }
    finally { salvando.current = false; }
    setDrafts(all => { const a = { ...all }; delete a[dkey]; return a; });
    if (cur !== CARDIO) setDay(d => { const a = { ...d }; delete a[user]; return a; });
    setTrocando(null);
    setMsg((cur === CARDIO ? 'Cardio salvo ✓' : 'Treino salvo ✓') + (extra.kcal ? ` · ≈ ${extra.kcal} kcal` : '') + (entry.evo ? ' · no Evolução' : '') + aviso);
  }

  async function remove(id) {
    if (sure !== id) { setSure(id); setTimeout(() => setSure(x => (x === id ? null : x)), 3000); return; }
    setSure(null);
    const l = logs.find(x => x.id === id);
    try { usar(await mudarDados(d => { d.logs = d.logs.filter(x => x.id !== id); })); }
    catch (e) { return setMsg(e.message); }
    if (l?.evo && meu) somarNoEvo(l, -1).then(() => setMsg('Apagado, e descontado do Evolução')).catch(() => setMsg('Apagado, mas não consegui descontar do Evolução'));
  }

  if (!fontsOk || !ready) return <View style={{ flex: 1, backgroundColor: c.red }} />;

  // Entrou alguém que ainda não tem treino montado.
  if (me && !meu) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView edges={['top']} style={[s.header, { paddingBottom: 16 }]}>
          <Text style={s.h1}>Diário de treino</Text>
          <Text style={s.ola}>Olá, {me.nome}</Text>
        </SafeAreaView>
        <View style={s.main}><Text style={s.body}>Ainda não há um treino montado para você. Peça para incluir no app.</Text></View>
      </View>
    );
  }

  const mine = logs.filter(l => l.user === user).sort((a, b) => b.ts - a.ts).slice(0, 20);
  const lastCardio = logs.filter(l => l.user === user && l.day === 'CARDIO').sort((a, b) => b.ts - a.ts)[0];

  const pesoCampo = pesoEvo ? (
    <View style={s.resumoLinha}>
      <Text style={s.resumoLbl}>Seu peso</Text>
      <Text style={s.body}><Text style={{ fontFamily: F.b }}>{String(pesoEvo.kg).replace('.', ',')} kg</Text>  <Text style={s.hint}>do Evolução, {fmtDate(pesoEvo.date)}</Text></Text>
    </View>
  ) : (
    <View style={s.resumoLinha}>
      <Text style={s.resumoLbl}>Seu peso</Text>
      <Field c={c} s={s} value={cfg.peso ? String(cfg.peso) : ''} placeholder="—" unit="kg" keyboardType="decimal-pad" small
        onChangeText={v => setConfig(cf => ({ ...cf, [user]: { ...cfg, peso: num(v) } }))}
        onBlur={() => salvarConfig(u => { u.peso = +cfg.peso || undefined; })} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={[s.header, meu && { paddingBottom: 14 }]}>
        <Text style={s.h1}>Diário de treino</Text>
        {meu ? <Text style={s.ola}>Treino de {plan.name}</Text> : (
          <View style={s.users}>
            {Object.entries(PLANS).map(([k, p]) => (
              <Pressable key={k} onPress={() => pickUser(k)} style={[s.userBtn, k === user && s.userOn]}
                accessibilityRole="button" accessibilityState={{ selected: k === user }}>
                <Text style={[s.userTxt, k === user && { color: c.ink }]}>{p.name}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </SafeAreaView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView testID="tela-treino" ref={scroller} contentContainerStyle={s.main} keyboardShouldPersistTaps="handled">
          {meErro && <Text style={[s.hint, { marginBottom: 10 }]}>Não consegui saber quem entrou no hub. Escolha a pessoa acima.</Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {tabs.map(d => {
              const on = d.id === cur.id, cardio = d === CARDIO;
              return (
                <Pressable key={d.id} onPress={() => pickDay(d.id)}
                  style={[s.tab, cardio && { borderColor: c.red }, on && { backgroundColor: cardio ? c.red : c.ink }]}>
                  <Text style={[s.tabTxt, cardio && { color: c.red }, on && { color: cardio ? '#fff' : c.bg }]}>
                    {d.title}{d.id === nextDay.id ? <Text style={{ fontFamily: F.r, fontSize: 13 }}>  · próximo</Text> : null}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={s.head}>
            <Text style={s.h2}>{cur.title}</Text>
            <Text style={s.hint}>{cur.focus}</Text>
          </View>

          {cur === CARDIO ? (
            <View>
              <Text style={[s.hint, { marginTop: 10 }]}>O que você fez?</Text>
              <View style={s.ctypes}>
                {CTYPES.map(t => (
                  <Pressable key={t} onPress={() => setDraft(d => ({ ...d, tipo: t }))}
                    style={[s.ctype, dr.tipo === t && { backgroundColor: c.red, borderColor: c.red }]}>
                    <Text style={[s.ctypeTxt, dr.tipo === t && { color: '#fff' }]}>{t}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={s.row}>
                <Field c={c} s={s} value={dr.min} placeholder="Tempo" unit="min" keyboardType="number-pad" align="left"
                  onChangeText={v => setDraft(d => ({ ...d, min: num(v) }))} />
                <Field c={c} s={s} value={dr.km} placeholder="Distância" unit="km" keyboardType="decimal-pad" align="left"
                  onChangeText={v => setDraft(d => ({ ...d, km: num(v) }))} />
              </View>
              <Field c={c} s={s} value={dr.obs} placeholder="Observação (opcional): ritmo, inclinação, como foi" align="left"
                onChangeText={v => setDraft(d => ({ ...d, obs: v }))} />
              <View style={s.resumo}>
                {pesoCampo}
                <Text style={s.body}>
                  {!peso ? (meu ? 'Registre seu peso no app Evolução (ou anote aqui) para estimar as calorias.' : 'Informe seu peso para estimar as calorias.')
                    : !dr.tipo || !dr.min ? 'Escolha o cardio e o tempo para estimar as calorias.'
                    : <>Gasto estimado: <Text style={s.kcal}>≈ {kcalCardio} kcal</Text></>}
                </Text>
              </View>
              <Text style={[s.hint, { marginTop: 10 }]}>
                {lastCardio ? 'Último cardio: ' + fmtDate(lastCardio.date) + ', ' + cardioText(lastCardio) : 'Nenhum cardio salvo ainda.'}
              </Text>
            </View>
          ) : (
            <View>
              <View testID="exercicios">{exercicios.map(x => {
                const last = lastFor(x.feito);
                const alts = alternativas(x.nome);
                const opcoes = x.feito !== x.nome ? [x.nome, ...alts.filter(a => a !== x.feito)] : alts;
                const ctipo = CARGA[x.carga];
                return (
                  <View key={cur.id + x.i} style={s.ex}>
                    <View style={s.top}>
                      <Figure name={x.fig} gear={x.objeto} c={c} />
                      <View style={{ flex: 1 }}>
                        <Text style={s.h3}>{x.feito}</Text>
                        {x.feito !== x.nome && <Text style={s.hint}>no lugar de {x.nome}</Text>}
                        <Text style={s.meta}>
                          <Text style={{ color: c.red, fontFamily: F.b }}>{x.base} × {x.reps}</Text>
                          {'   '}{last ? 'Última: ' + last : 'Primeira vez'}
                        </Text>
                        {opcoes.length > 0 && (
                          <Pressable onPress={() => setTrocando(t => (t === x.i ? null : x.i))} style={s.trocar} hitSlop={4}
                            accessibilityRole="button" accessibilityState={{ expanded: trocando === x.i }}>
                            <Text style={s.trocarTxt}>Trocar exercício {trocando === x.i ? '▴' : '▾'}</Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                    {trocando === x.i && (
                      <View style={s.opcoes}>
                        <Text style={[s.hint, { width: '100%' }]}>Só para hoje. O treino continua com {x.nome}.</Text>
                        {opcoes.map(o => (
                          <Pressable key={o} style={s.opcao} onPress={() => { setEx(x.i, e => { const a = { ...e }; if (o === x.nome) delete a.sub; else a.sub = o; return a; }); setTrocando(null); }}>
                            <Text style={s.opcaoTxt}>{o === x.nome ? `Voltar para ${o}` : o}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                    <Text style={[s.hint, { marginTop: 6 }]}>{ctipo.dica({ nome: x.barraNome, kg: x.barra })}</Text>
                    {x.carga === 'barra' && (
                      <View style={[s.resumoLinha, { marginTop: 6 }]}>
                        <Text style={s.resumoLbl}>Peso da {x.barraNome}</Text>
                        <Field c={c} s={s} value={String(x.barra)} placeholder="0" unit="kg" keyboardType="decimal-pad" small
                          onChangeText={v => mudarBarra(x.feito, num(v))}
                          onBlur={() => salvarConfig(u => { u.barras = { ...(u.barras || {}), [x.feito]: +x.barra || 0 }; })} />
                      </View>
                    )}
                    {Array.from({ length: x.n }, (_, k) => {
                      const v = x.e[k] || {};
                      const t = total(x.carga, v.kg, x.barra);
                      const mostraTotal = v.kg !== undefined && v.kg !== '' && (x.carga === 'barra' || x.carga === 'halteres');
                      return (
                        <View key={k} style={s.set}>
                          <View style={s.setLblBox}>
                            <Text style={[s.setLbl, k >= x.base && { color: c.red }]}>Série {k + 1}</Text>
                            {mostraTotal && <Text style={s.total}>{fmtKg(t)} kg</Text>}
                          </View>
                          {x.carga === 'corpo'
                            ? <View style={[s.field, s.semCarga]}><Text style={s.unit}>sem carga</Text></View>
                            : <Field c={c} s={s} value={v.kg} placeholder="0" unit={ctipo.un} keyboardType="decimal-pad"
                                onChangeText={t2 => setSet(x.i, k, 'kg', num(t2))} />}
                          <Field c={c} s={s} value={v.reps} placeholder={String(x.reps).replace(/\D.*$/, '')}
                            unit={/s$/.test(x.reps) ? 'seg' : 'rep'} keyboardType="number-pad"
                            onChangeText={t2 => setSet(x.i, k, 'reps', num(t2))} />
                          <Pressable onPress={() => setSet(x.i, k, 'ok', !v.ok)} accessibilityLabel={`Série ${k + 1} feita`}
                            style={[s.chk, v.ok && { backgroundColor: c.ink, borderColor: c.ink }]}>
                            <Text style={[s.chkTxt, v.ok && { color: c.bg }]}>✓</Text>
                          </Pressable>
                        </View>
                      );
                    })}
                    <View style={s.maisMenos}>
                      <Pressable style={s.maisBtn} onPress={() => setEx(x.i, e => ({ ...e, extra: (e.extra || 0) + 1 }))}>
                        <Text style={s.maisTxt}>+ série</Text>
                      </Pressable>
                      {x.n > x.base && (
                        <Pressable style={s.maisBtn} onPress={() => setEx(x.i, e => { const a = { ...e, extra: e.extra - 1 }; delete a[x.n - 1]; return a; })}>
                          <Text style={[s.maisTxt, { color: c.mute }]}>tirar a série extra</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}</View>

              <View style={s.resumo}>
                <Text style={s.h3}>Resumo do treino</Text>
                {pesoCampo}
                <View style={s.resumoLinha}>
                  <Text style={s.resumoLbl}>Duração</Text>
                  <Field c={c} s={s} value={dr.dur} placeholder={String(minTreino || '—')} unit="min" keyboardType="number-pad" small
                    onChangeText={v => setDraft(d => ({ ...d, dur: num(v) }))} />
                </View>
                <Text style={s.hint}>
                  {dr.dur ? 'Duração que você informou.' : minAuto ? 'Contada desde a primeira série anotada. Pode corrigir.' : series ? 'Estimada pelas séries (2,5 min cada). Pode corrigir.' : 'Começa a contar na primeira série anotada.'}
                </Text>
                <Text style={[s.body, { marginTop: 6 }]}>
                  {!peso ? (meu ? 'Registre seu peso no app Evolução (ou anote aqui) para estimar as calorias.' : 'Informe seu peso para estimar as calorias.')
                    : !series ? 'Anote as séries para estimar as calorias.'
                    : <>Gasto estimado: <Text style={s.kcal}>≈ {kcalTreino} kcal</Text></>}
                </Text>
              </View>
            </View>
          )}

          <View style={[s.head, { marginTop: 28 }]}>
            <Text style={s.h2}>Histórico</Text>
            <Text style={s.hint}>Salvo no hub</Text>
          </View>
          {!mine.length && <Text style={[s.hint, { paddingVertical: 10 }]}>Nenhum treino salvo ainda.</Text>}
          {mine.map(l => {
            let title, sub;
            if (l.day === 'CARDIO') {
              const cc = (l.items && l.items[0]) || {};
              title = 'Cardio'; sub = cardioText(l) + (cc.obs ? ' · ' + cc.obs : '');
            } else {
              const d = plan.days.find(x => x.id === l.day);
              const sets = l.items.reduce((a, it) => a + it.sets.length, 0);
              const vol = l.items.reduce((a, it) => a + volume(it), 0);
              const trocas = l.items.filter(it => it.no_lugar_de).length;
              title = d ? d.title : l.day;
              sub = `${l.items.length} exercício${l.items.length > 1 ? 's' : ''} · ${sets} série${sets > 1 ? 's' : ''}` +
                (vol ? ' · ' + Math.round(vol).toLocaleString('pt-BR') + ' kg levantados' : '') +
                (trocas ? ` · ${trocas} troca${trocas > 1 ? 's' : ''}` : '');
            }
            if (l.min && l.day !== 'CARDIO') sub += ` · ${l.min} min`;
            if (l.kcal) sub += ` · ≈ ${l.kcal} kcal`;
            return (
              <View key={l.id} style={s.hist}>
                <Text style={s.histDate}>{fmtDate(l.date)}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.body, l.day === 'CARDIO' && { color: c.red }]}>{title}</Text>
                  <Text style={s.hint}>{sub}</Text>
                </View>
                <Pressable onPress={() => remove(l.id)} style={s.del} hitSlop={6}>
                  <Text style={[s.hint, { textDecorationLine: 'underline' }, sure === l.id && { color: c.red, fontFamily: F.b }]}>
                    {sure === l.id ? 'Confirmar' : 'Apagar'}
                  </Text>
                </Pressable>
              </View>
            );
          })}
          <Text style={s.note}>
            Treinos montados como ponto de partida, com exercícios comuns de academia. Os bonecos mostram o começo do movimento tracejado e o fim em traço cheio. As calorias são uma estimativa pelo peso e pelo tempo (Compêndio de Atividades Físicas), não uma medida. Vale ajustar cargas e exercícios com um professor de educação física.
          </Text>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={s.bar}>
          <Pressable onPress={save} style={({ pressed }) => [s.save, pressed && { opacity: 0.8 }]}>
            <Text style={s.saveTxt}>{cur === CARDIO ? 'Salvar cardio' : 'Salvar treino'}</Text>
          </Pressable>
          <Text style={[s.body, { flex: 1 }]}>{msg}</Text>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({ c, s, unit, align, small, ...props }) {
  return (
    <View style={[s.field, small && s.fieldSmall]}>
      <TextInput {...props} value={props.value || ''} placeholderTextColor={c.mute}
        style={[s.input, { textAlign: align === 'left' ? 'left' : 'right' }]} />
      {unit ? <Text style={s.unit}>{unit}</Text> : null}
    </View>
  );
}

const makeStyles = c => StyleSheet.create({
  header: { backgroundColor: c.red, paddingHorizontal: 16, paddingTop: 12 },
  h1: { fontFamily: F.x, fontSize: 34, lineHeight: 38, color: '#fff', marginBottom: 12 },
  ola: { fontFamily: F.b, fontSize: 18, color: '#fff' },
  users: { flexDirection: 'row', gap: 6 },
  userBtn: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: 'rgba(0,0,0,0.18)' },
  userOn: { backgroundColor: c.bg },
  userTxt: { fontFamily: F.b, fontSize: 18, color: '#fff' },
  main: { padding: 16, paddingBottom: 24 },
  tab: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderWidth: 2, borderColor: c.ink, borderRadius: 999 },
  tabTxt: { fontFamily: F.b, fontSize: 15, color: c.ink },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginTop: 18, borderTopWidth: 4, borderTopColor: c.ink, paddingTop: 10 },
  h2: { fontFamily: F.x, fontSize: 28, lineHeight: 32, color: c.ink },
  hint: { fontFamily: F.r, fontSize: 14, color: c.mute },
  body: { fontFamily: F.r, fontSize: 15, color: c.ink },
  ex: { borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 14 },
  top: { flexDirection: 'row', gap: 14, alignItems: 'center', marginBottom: 4 },
  h3: { fontFamily: F.b, fontSize: 17, lineHeight: 22, color: c.ink },
  meta: { fontFamily: F.r, fontSize: 14, color: c.mute, marginTop: 2 },
  trocar: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center', marginTop: 4 },
  trocarTxt: { fontFamily: F.b, fontSize: 14, color: c.red, textDecorationLine: 'underline' },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10, marginTop: 6, backgroundColor: c.soft, borderRadius: 10 },
  opcao: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderWidth: 2, borderColor: c.ink, borderRadius: 10, backgroundColor: c.bg },
  opcaoTxt: { fontFamily: F.b, fontSize: 14, color: c.ink },
  set: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  setLblBox: { width: 62 },
  setLbl: { fontFamily: F.r, fontSize: 14, color: c.mute },
  total: { fontFamily: F.b, fontSize: 12, color: c.ink },
  field: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: c.soft, borderRadius: 8, paddingHorizontal: 10 },
  fieldSmall: { flexGrow: 0, flexShrink: 0, flexBasis: 120, width: 120 },
  semCarga: { minHeight: 44, justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, width: 0, minHeight: 44, fontFamily: F.r, fontSize: 16, color: c.ink, paddingVertical: 0, paddingRight: 6 },
  unit: { fontFamily: F.r, fontSize: 13, color: c.mute },
  chk: { width: 48, height: 44, borderWidth: 2, borderColor: c.line, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  chkTxt: { fontFamily: F.x, fontSize: 18, color: c.ink },
  maisMenos: { flexDirection: 'row', gap: 16, marginTop: 8, marginLeft: 70 },
  maisBtn: { minHeight: 40, justifyContent: 'center' },
  maisTxt: { fontFamily: F.b, fontSize: 14, color: c.red },
  resumo: { marginTop: 18, padding: 14, gap: 8, backgroundColor: c.soft, borderRadius: 12 },
  resumoLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  resumoLbl: { fontFamily: F.r, fontSize: 15, color: c.ink, minWidth: 110 },
  kcal: { fontFamily: F.x, color: c.red },
  ctypes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 12 },
  ctype: { width: '48.5%', minHeight: 52, borderWidth: 2, borderColor: c.line, borderRadius: 10, paddingHorizontal: 12, justifyContent: 'center' },
  ctypeTxt: { fontFamily: F.b, fontSize: 15, color: c.ink },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  hist: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
  histDate: { width: 52, fontFamily: F.b, fontSize: 15, color: c.ink },
  del: { minHeight: 44, minWidth: 64, alignItems: 'flex-end', justifyContent: 'center' },
  note: { fontFamily: F.r, fontSize: 13, color: c.mute, marginTop: 24 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.bg },
  save: { minHeight: 52, paddingHorizontal: 24, borderRadius: 10, backgroundColor: c.red, justifyContent: 'center' },
  saveTxt: { fontFamily: F.x, fontSize: 18, color: '#fff' },
});
