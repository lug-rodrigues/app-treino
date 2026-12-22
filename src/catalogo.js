// Como cada exercício é carregado, que boneco usa e por quais ele pode ser trocado no dia.

// Tipos de carga. "un" é o que aparece no campo; "total" diz como chegar no peso levantado.
//   barra:    kg de cada lado + peso da barra (a barra pode ser ajustada por pessoa)
//   halteres: kg de cada halter, são dois
//   halter:   um halter só (ou uma anilha)
//   maquina:  o número marcado na máquina ou na polia
//   corpo:    peso do corpo, sem campo de carga
export const CARGA = {
  barra:    { un: 'kg/lado', dica: b => `Anote o peso de cada lado. A ${b.nome} (${b.kg} kg) entra na conta.` },
  halteres: { un: 'kg cada', dica: () => 'Anote o peso de um halter. São dois, então o total é o dobro.' },
  halter:   { un: 'kg', dica: () => 'Um halter só: anote o peso dele.' },
  maquina:  { un: 'kg', dica: () => 'Anote o número marcado na máquina ou na polia.' },
  corpo:    { un: '', dica: () => 'Peso do corpo, sem carga.' },
};

// nome: [boneco, carga, peso padrão da barra, objeto no boneco (opcional), nome da barra (opcional)]
const L = {
  'Supino reto com barra': ['supino', 'barra', 20],
  'Supino reto com halteres': ['supino', 'halteres', 0, 'db'],
  'Supino na máquina': ['supMaq', 'maquina'],
  'Supino no Smith': ['supino', 'barra', 0, 'bar', 'barra do Smith'],
  'Supino inclinado com halteres': ['inclinado', 'halteres'],
  'Supino inclinado com barra': ['inclinado', 'barra', 20, 'bar'],
  'Supino inclinado no Smith': ['inclinado', 'barra', 0, 'bar', 'barra do Smith'],
  'Crucifixo na máquina (peck deck)': ['peck', 'maquina'],
  'Crucifixo na máquina': ['peck', 'maquina'],
  'Crucifixo com halteres': ['supino', 'halteres', 0, 'db'],
  'Crossover na polia': ['cross', 'maquina'],
  'Tríceps testa': ['testa', 'barra', 10, 'bar', 'barra W'],
  'Tríceps testa com halteres': ['testa', 'halteres', 0, 'db'],
  'Tríceps na polia com corda': ['corda', 'maquina'],
  'Tríceps na polia com barra': ['corda', 'maquina'],
  'Tríceps francês com halter': ['frances', 'halter'],
  'Tríceps francês na polia': ['frances', 'maquina', 0, 'h'],
  'Puxada frontal': ['puxada', 'maquina'],
  'Puxada com triângulo': ['puxada', 'maquina'],
  'Barra fixa': ['puxada', 'corpo', 0, 'h'],
  'Remada curvada com barra': ['curvada', 'barra', 20],
  'Remada curvada com halteres': ['curvada', 'halteres', 0, 'db'],
  'Remada baixa': ['baixa', 'maquina'],
  'Remada na máquina': ['baixa', 'maquina'],
  'Remada unilateral com halter': ['unilat', 'halter'],
  'Pullover na polia': ['pullover', 'maquina'],
  'Pullover com halter': ['pullover', 'halter', 0, 'db'],
  'Rosca direta com barra': ['rosca', 'barra', 10, 'bar', 'barra W'],
  'Rosca direta com halteres': ['roscaDb', 'halteres'],
  'Rosca martelo': ['roscaDb', 'halteres'],
  'Rosca na polia': ['rosca', 'maquina', 0, 'h'],
  'Rosca Scott': ['rosca', 'barra', 10, 'bar', 'barra W'],
  'Agachamento livre': ['agach', 'barra', 20],
  'Agachamento no Smith': ['agach', 'barra', 0, 'bar', 'barra do Smith'],
  'Agachamento goblet (com halter)': ['goblet', 'halter'],
  'Hack machine': ['agach', 'maquina', 0, 'h'],
  'Leg press 45°': ['legpress', 'barra', 0, '', 'plataforma'],
  'Leg press horizontal': ['legpress', 'maquina'],
  'Cadeira extensora': ['extensora', 'maquina'],
  'Mesa flexora': ['flexora', 'maquina'],
  'Cadeira flexora': ['extensora', 'maquina'],
  'Stiff': ['stiff', 'barra', 20],
  'Stiff com halteres': ['stiffDb', 'halteres'],
  'Afundo (passada)': ['afundo', 'halteres'],
  'Afundo no Smith': ['afundo', 'barra', 0, 'bar', 'barra do Smith'],
  'Agachamento búlgaro': ['afundo', 'halteres'],
  'Panturrilha em pé': ['pantPe', 'halteres'],
  'Panturrilha na máquina': ['pantPe', 'maquina', 0, ''],
  'Panturrilha no leg press': ['legpress', 'maquina'],
  'Panturrilha sentada': ['pantSent', 'maquina'],
  'Desenvolvimento com halteres': ['desenv', 'halteres'],
  'Desenvolvimento na máquina': ['desenv', 'maquina', 0, 'h'],
  'Desenvolvimento com barra': ['desenv', 'barra', 20, 'bar'],
  'Elevação lateral': ['lateral', 'halteres'],
  'Elevação lateral na polia': ['lateral', 'maquina', 0, 'h'],
  'Elevação frontal': ['frontal', 'halteres'],
  'Elevação frontal com anilha': ['frontal', 'halter'],
  'Crucifixo invertido': ['invertido', 'maquina'],
  'Crucifixo invertido com halteres': ['invertido', 'halteres', 0, 'db'],
  'Encolhimento com halteres': ['encolhe', 'halteres'],
  'Encolhimento com barra': ['encolhe', 'barra', 20, 'bar'],
  'Abdominal infra': ['infra', 'corpo'],
  'Abdominal supra': ['supra', 'corpo'],
  'Abdominal na máquina': ['supra', 'maquina'],
  'Prancha (segundos)': ['prancha', 'corpo'],
  'Agachamento sumô com halter': ['sumo', 'halter'],
  'Glúteo na polia (coice)': ['coice', 'maquina'],
  'Glúteo na máquina': ['coice', 'maquina'],
  'Cadeira adutora': ['adutora', 'maquina'],
  'Cadeira abdutora': ['abdutora', 'maquina'],
  'Elevação pélvica': ['pelvica', 'barra', 20],
  'Elevação pélvica na máquina': ['pelvica', 'maquina', 0, 'h'],
  'Elevação pélvica com halter': ['pelvica', 'halter', 0, 'db'],
};

// Exercícios que trabalham a mesma coisa e podem substituir um ao outro.
const GRUPOS = [
  ['Supino reto com barra', 'Supino reto com halteres', 'Supino na máquina', 'Supino no Smith'],
  ['Supino inclinado com halteres', 'Supino inclinado com barra', 'Supino inclinado no Smith', 'Supino na máquina'],
  ['Crucifixo na máquina (peck deck)', 'Crucifixo na máquina', 'Crucifixo com halteres', 'Crossover na polia'],
  ['Tríceps testa', 'Tríceps testa com halteres', 'Tríceps francês com halter', 'Tríceps na polia com barra'],
  ['Tríceps na polia com corda', 'Tríceps na polia com barra', 'Tríceps francês na polia'],
  ['Tríceps francês com halter', 'Tríceps francês na polia', 'Tríceps testa'],
  ['Puxada frontal', 'Puxada com triângulo', 'Barra fixa'],
  ['Remada curvada com barra', 'Remada curvada com halteres', 'Remada na máquina', 'Remada baixa'],
  ['Remada baixa', 'Remada na máquina', 'Remada unilateral com halter'],
  ['Remada unilateral com halter', 'Remada na máquina', 'Remada curvada com halteres'],
  ['Pullover na polia', 'Pullover com halter'],
  ['Rosca direta com barra', 'Rosca direta com halteres', 'Rosca na polia', 'Rosca Scott'],
  ['Rosca martelo', 'Rosca direta com halteres', 'Rosca na polia'],
  ['Agachamento livre', 'Agachamento no Smith', 'Hack machine', 'Leg press 45°'],
  ['Agachamento goblet (com halter)', 'Agachamento no Smith', 'Hack machine', 'Agachamento sumô com halter'],
  ['Leg press 45°', 'Leg press horizontal', 'Hack machine'],
  ['Cadeira extensora', 'Afundo (passada)'],
  ['Mesa flexora', 'Cadeira flexora'],
  ['Stiff', 'Stiff com halteres'],
  ['Afundo (passada)', 'Afundo no Smith', 'Agachamento búlgaro'],
  ['Panturrilha em pé', 'Panturrilha na máquina', 'Panturrilha no leg press', 'Panturrilha sentada'],
  ['Desenvolvimento com halteres', 'Desenvolvimento na máquina', 'Desenvolvimento com barra'],
  ['Elevação lateral', 'Elevação lateral na polia'],
  ['Elevação frontal', 'Elevação frontal com anilha'],
  ['Crucifixo invertido', 'Crucifixo invertido com halteres'],
  ['Encolhimento com halteres', 'Encolhimento com barra'],
  ['Abdominal infra', 'Abdominal supra', 'Abdominal na máquina'],
  ['Abdominal supra', 'Abdominal infra', 'Abdominal na máquina'],
  ['Prancha (segundos)', 'Abdominal supra'],
  ['Agachamento sumô com halter', 'Agachamento goblet (com halter)', 'Cadeira adutora'],
  ['Glúteo na polia (coice)', 'Glúteo na máquina', 'Elevação pélvica'],
  ['Cadeira adutora', 'Agachamento sumô com halter'],
  ['Cadeira abdutora', 'Glúteo na polia (coice)'],
  ['Elevação pélvica', 'Elevação pélvica na máquina', 'Elevação pélvica com halter'],
  ['Supino na máquina', 'Supino reto com halteres', 'Supino reto com barra'],
];

export function info(nome) {
  const [fig, carga, barra = 0, objeto, barraNome] = L[nome] || [null, 'maquina'];
  return { fig, carga, barra, objeto, barraNome: barraNome || 'barra' };
}

export function alternativas(nome) {
  const s = new Set();
  for (const g of GRUPOS) if (g[0] === nome) g.slice(1).forEach(x => s.add(x));
  return [...s].filter(x => x !== nome);
}

// Grupos musculares no formato do app Evolução (só o principal de cada exercício).
const MUSCULOS = [
  [/supino|crucifixo(?! invertido)|crossover|peck/i, 'Peito'],
  [/tr[ií]ceps/i, 'Tríceps'],
  [/puxada|barra fixa|remada|pullover/i, 'Dorsal'],
  [/rosca/i, 'Bíceps'],
  [/desenvolvimento|eleva[cç][aã]o (lateral|frontal)/i, 'Ombro'],
  [/crucifixo invertido/i, 'Posterior de ombro'],
  [/encolhimento/i, 'Trapézio'],
  [/agachamento|leg press|hack|extensora|afundo|b[uú]lgaro/i, 'Quadríceps'],
  [/stiff|flexora/i, 'Posterior'],
  [/gl[uú]teo|p[eé]lvica|abdutora|sum[oô]|afundo|b[uú]lgaro/i, 'Glúteo'],
  [/adutora/i, 'Quadríceps'],
  [/panturrilha/i, 'Panturrilha'],
  [/abdominal|prancha/i, 'Abdômen'],
];
export function musculos(nome) {
  if (/panturrilha/i.test(nome)) return ['Panturrilha'];
  return [...new Set(MUSCULOS.filter(([re]) => re.test(nome)).map(([, g]) => g))];
}

// Peso total levantado numa série, a partir do que foi anotado.
export function total(carga, kg, barra) {
  const k = +kg || 0;
  if (carga === 'corpo') return 0;
  if (carga === 'barra') return k || barra ? 2 * k + (+barra || 0) : 0;
  if (carga === 'halteres') return 2 * k;
  return k;
}

// Calorias: MET × peso (kg) × horas. Valores do Compêndio de Atividades Físicas.
// Musculação com vários exercícios e 8 a 15 repetições, contando os descansos: 3,5 MET.
export const MET_MUSCULACAO = 3.5;
const MET_CARDIO = {
  'Bicicleta ergométrica': 6.8, 'Elíptico': 5.0, 'Escada': 9.0, 'Remo': 7.0,
  'Pular corda': 11.8, 'Natação': 6.0, 'Outro': 5.0,
};
// Na esteira, caminhada e corrida, a velocidade muda muito o gasto.
function metVelocidade(kmh, tipo) {
  if (!kmh) return tipo === 'Corrida' ? 9.8 : tipo === 'Caminhada' ? 3.5 : 6.0;
  if (kmh < 4) return 2.8;
  if (kmh < 5.5) return 3.5;
  if (kmh < 6.5) return 4.3;
  if (kmh < 8) return 6.0;
  if (kmh < 9.7) return 8.3;
  if (kmh < 11.3) return 9.8;
  if (kmh < 12.9) return 11.0;
  return 11.8;
}
export function metCardio(tipo, min, km) {
  if (['Esteira', 'Caminhada', 'Corrida'].includes(tipo)) {
    const kmh = +km && +min ? +km / (+min / 60) : 0;
    return metVelocidade(kmh, tipo);
  }
  return MET_CARDIO[tipo] || 5.0;
}
export const kcal = (met, pesoKg, min) => (+pesoKg && +min ? Math.round(met * pesoKg * (min / 60)) : 0);
