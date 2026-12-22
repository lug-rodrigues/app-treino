import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Archivo_400Regular, Archivo_700Bold, Archivo_800ExtraBold } from '@expo-google-fonts/archivo';
import { PLANS, CARDIO, CTYPES } from './src/data';
import Figure from './src/Figure';
import { ler, mudar } from './src/hub';

const mudarLogs = async fn => (await mudar('treino', () => ({ logs: [] }), d => { d.logs = fn(d.logs); })).logs;

const LIGHT = { bg: '#ffffff', ink: '#111111', soft: '#f2f2f2', line: '#dcdcdc', mute: '#666666', red: '#e4002b' };
const DARK = { bg: '#0e0e0e', ink: '#f2f2f2', soft: '#1c1c1c', line: '#333333', mute: '#9a9a9a', red: '#e4002b' };
const F = { r: 'Archivo_400Regular', b: 'Archivo_700Bold', x: 'Archivo_800ExtraBold' };

const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const fmtDate = s => { const [, m, d] = String(s).split('-'); return d + '/' + m; };
const num = v => v.replace(',', '.').trim();

async function load(key, fallback) {
  try { const v = await AsyncStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function keep(key, value) { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); }

function cardioText(l) {
  const c = (l.items && l.items[0]) || {};
  return [c.ex, c.min ? c.min + ' min' : '', c.km ? c.km + ' km' : ''].filter(Boolean).join(' · ');
}

export default function App() {
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}

function Main() {
  const c = useColorScheme() === 'dark' ? DARK : LIGHT;
  const s = useMemo(() => makeStyles(c), [c]);
  const [fontsOk] = useFonts({ Archivo_400Regular, Archivo_700Bold, Archivo_800ExtraBold });

  const [ready, setReady] = useState(false);
  const [user, setUser] = useState('lucas');
  const [day, setDay] = useState({});
  const [drafts, setDrafts] = useState({});
  const [logs, setLogs] = useState([]);
  const [msg, setMsg] = useState('');
  const [sure, setSure] = useState(null);
  const scroller = useRef(null);

  useEffect(() => {
    (async () => {
      const st = await load('treino.state', {});
      setUser(PLANS[st.user] ? st.user : 'lucas');
      setDay(st.day || {});
      setDrafts(st.drafts || {});
      const d = await ler('treino');
      setLogs(d.dados ? d.dados.logs : []);
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (ready) keep('treino.state', { user, day, drafts }); }, [ready, user, day, drafts]);

  const plan = PLANS[user];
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
  const setSet = (i, n, field, value) => setDraft(d => {
    const ex = { ...(d[i] || {}) };
    ex[n] = { ...(ex[n] || {}), [field]: value };
    return { ...d, [i]: ex };
  });

  function lastFor(exName) {
    const l = logs.filter(x => x.user === user && x.day !== 'CARDIO' && (x.items || []).some(it => it.ex === exName))
      .sort((a, b) => b.ts - a.ts)[0];
    if (!l) return null;
    const it = l.items.find(it => it.ex === exName);
    return fmtDate(l.date) + ': ' + it.sets.map(x => (x.kg ? x.kg + 'kg×' : '') + (x.reps || '–')).join(', ');
  }

  function pickUser(u) { setUser(u); setMsg(''); setSure(null); scroller.current?.scrollTo({ y: 0, animated: false }); }
  function pickDay(id) { setDay(d => ({ ...d, [user]: id })); setMsg(''); scroller.current?.scrollTo({ y: 0, animated: false }); }

  useEffect(() => {
    const ver = () => { if (!document.hidden) ler('treino').then(d => d.dados && setLogs(d.dados.logs)).catch(() => {}); };
    document.addEventListener('visibilitychange', ver);
    return () => document.removeEventListener('visibilitychange', ver);
  }, []);

  const salvando = useRef(false);
  async function save() {
    if (salvando.current) return;
    let items;
    if (cur === CARDIO) {
      if (!dr.tipo) return setMsg('Escolha qual cardio você fez.');
      if (!dr.min) return setMsg('Preencha o tempo em minutos.');
      items = [{ ex: dr.tipo, min: dr.min, km: dr.km || '', obs: (dr.obs || '').slice(0, 200) }];
    } else {
      items = cur.ex.map(([name, n], i) => ({
        ex: name,
        sets: Array.from({ length: n }, (_, k) => (dr[i] && dr[i][k]) || {})
          .filter(v => v.ok || v.reps || v.kg).map(v => ({ kg: v.kg || '', reps: v.reps || '' })),
      })).filter(it => it.sets.length);
      if (!items.length) return setMsg('Preencha ou marque pelo menos uma série.');
    }
    const entry = { id: user + '-' + Date.now(), user, day: cur.id, date: today(), ts: Date.now(), items };
    salvando.current = true; setMsg('Salvando…');
    try { setLogs(await mudarLogs(l => [...l, entry])); }
    catch (e) { return setMsg(e.message); }
    finally { salvando.current = false; }
    setDrafts(all => { const a = { ...all }; delete a[dkey]; return a; });
    if (cur !== CARDIO) setDay(d => { const a = { ...d }; delete a[user]; return a; });
    setMsg(cur === CARDIO ? 'Cardio salvo ✓' : 'Treino salvo ✓');
  }

  function remove(id) {
    if (sure !== id) { setSure(id); setTimeout(() => setSure(x => (x === id ? null : x)), 3000); return; }
    setSure(null);
    mudarLogs(l => l.filter(x => x.id !== id)).then(setLogs).catch(e => setMsg(e.message));
  }

  if (!fontsOk || !ready) return <View style={{ flex: 1, backgroundColor: c.red }} />;

  const mine = logs.filter(l => l.user === user).sort((a, b) => b.ts - a.ts).slice(0, 20);
  const lastCardio = logs.filter(l => l.user === user && l.day === 'CARDIO').sort((a, b) => b.ts - a.ts)[0];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={s.header}>
        <Text style={s.h1}>Diário de treino</Text>
        <View style={s.users}>
          {Object.entries(PLANS).map(([k, p]) => (
            <Pressable key={k} onPress={() => pickUser(k)} style={[s.userBtn, k === user && s.userOn]}
              accessibilityRole="button" accessibilityState={{ selected: k === user }}>
              <Text style={[s.userTxt, k === user && { color: c.ink }]}>{p.name}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView testID="tela-treino" ref={scroller} contentContainerStyle={s.main} keyboardShouldPersistTaps="handled">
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
              <Text style={[s.hint, { marginTop: 10 }]}>
                {lastCardio ? 'Último cardio: ' + fmtDate(lastCardio.date) + ', ' + cardioText(lastCardio) : 'Nenhum cardio salvo ainda.'}
              </Text>
            </View>
          ) : <View testID="exercicios">{cur.ex.map(([name, n, reps, fig], i) => {
            const last = lastFor(name);
            return (
              <View key={cur.id + i} style={s.ex}>
                <View style={s.top}>
                  <Figure name={fig} c={c} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.h3}>{name}</Text>
                    <Text style={s.meta}>
                      <Text style={{ color: c.red, fontFamily: F.b }}>{n} × {reps}</Text>
                      {'   '}{last ? 'Última: ' + last : 'Primeira vez'}
                    </Text>
                  </View>
                </View>
                {Array.from({ length: n }, (_, k) => {
                  const v = (dr[i] && dr[i][k]) || {};
                  return (
                    <View key={k} style={s.set}>
                      <Text style={s.setLbl}>Série {k + 1}</Text>
                      <Field c={c} s={s} value={v.kg} placeholder="0" unit="kg" keyboardType="decimal-pad"
                        onChangeText={t => setSet(i, k, 'kg', num(t))} />
                      <Field c={c} s={s} value={v.reps} placeholder={String(reps).replace(/\D.*$/, '')} unit="rep" keyboardType="number-pad"
                        onChangeText={t => setSet(i, k, 'reps', num(t))} />
                      <Pressable onPress={() => setSet(i, k, 'ok', !v.ok)} accessibilityLabel={`Série ${k + 1} feita`}
                        style={[s.chk, v.ok && { backgroundColor: c.ink, borderColor: c.ink }]}>
                        <Text style={[s.chkTxt, v.ok && { color: c.bg }]}>✓</Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            );
          })}</View>}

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
              const vol = l.items.reduce((a, it) => a + it.sets.reduce((b, x) => b + (+x.kg || 0) * (+x.reps || 0), 0), 0);
              title = d ? d.title : l.day;
              sub = `${l.items.length} exercício${l.items.length > 1 ? 's' : ''} · ${sets} série${sets > 1 ? 's' : ''}` +
                (vol ? ' · ' + Math.round(vol).toLocaleString('pt-BR') + ' kg levantados' : '');
            }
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
            Treinos montados como ponto de partida, com exercícios comuns de academia. Os bonecos mostram o começo do movimento tracejado e o fim em traço cheio. Vale ajustar cargas e exercícios com um professor de educação física.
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

function Field({ c, s, unit, align, ...props }) {
  return (
    <View style={s.field}>
      <TextInput {...props} value={props.value || ''} placeholderTextColor={c.mute}
        style={[s.input, { textAlign: align === 'left' ? 'left' : 'right' }]} />
      {unit ? <Text style={s.unit}>{unit}</Text> : null}
    </View>
  );
}

const makeStyles = c => StyleSheet.create({
  header: { backgroundColor: c.red, paddingHorizontal: 16, paddingTop: 12 },
  h1: { fontFamily: F.x, fontSize: 34, lineHeight: 38, color: '#fff', marginBottom: 12 },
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
  set: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  setLbl: { width: 58, fontFamily: F.r, fontSize: 14, color: c.mute },
  field: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: c.soft, borderRadius: 8, paddingHorizontal: 10 },
  input: { flex: 1, minWidth: 0, width: 0, minHeight: 44, fontFamily: F.r, fontSize: 16, color: c.ink, paddingVertical: 0, paddingRight: 6 },
  unit: { fontFamily: F.r, fontSize: 13, color: c.mute },
  chk: { width: 48, height: 44, borderWidth: 2, borderColor: c.line, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  chkTxt: { fontFamily: F.x, fontSize: 18, color: c.ink },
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
