// Treinos, bonecos e opções de cardio.

// Bonecos: cada pose é "cabeça pescoço quadril cotovelo punho joelho tornozelo"; depois da barra vêm o outro braço e a outra perna.
// s = começo do movimento (tracejado), e = fim (traço cheio).
// g: o que vai na mão (bar = anilha da barra vista de lado, db = halter, h = pegador).
// p: aparelhos ([r]etângulo, [l]inha grossa, [k] cabo fino).
export const FIG = {
  supino:   {s:'26,60 36,62 66,62 30,72 38,56 84,72 90,103', e:'26,60 36,62 66,62 36,46 36,31 84,72 90,103', g:'bar', p:[['r',18,66,72,5],['l',28,71,28,104],['l',80,71,80,104]]},
  inclinado:{s:'30,37 36,46 62,70 30,60 40,46 84,72 86,103', e:'30,37 36,46 62,70 42,32 46,18 84,72 86,103', g:'db', p:[['l',22,36,62,78],['r',56,74,30,5],['l',70,79,70,104]]},
  peck:     {s:'60,14 60,26 60,56 36,30 30,16 50,66 50,100 / 84,30 90,16 70,66 70,100', e:'60,14 60,26 60,56 52,30 56,16 50,66 50,100 / 68,30 64,16 70,66 70,100', p:[['r',44,58,32,6],['l',18,-4,18,104],['l',102,-4,102,104]]},
  cross:    {s:'60,16 60,26 60,56 40,22 24,14 54,78 50,102 / 80,22 96,14 66,78 70,102', e:'60,16 60,26 60,56 48,40 56,52 54,78 50,102 / 72,40 64,52 66,78 70,102', g:'h', p:[['l',8,-6,8,104],['l',112,-6,112,104],['k',8,-2,56,52],['k',112,-2,64,52]]},
  testa:    {s:'26,60 36,62 66,62 34,46 22,52 84,72 90,103', e:'26,60 36,62 66,62 34,46 34,31 84,72 90,103', g:'bar', p:[['r',18,66,72,5],['l',28,71,28,104],['l',80,71,80,104]]},
  corda:    {s:'58,16 59,26 58,56 62,42 74,32 60,78 58,102', e:'58,16 59,26 58,56 62,42 66,57 60,78 58,102', g:'h', p:[['l',100,-8,100,104],['k',100,-4,66,57]]},
  frances:  {s:'58,18 60,28 60,58 61,12 50,22 60,80 60,102', e:'58,18 60,28 60,58 61,12 62,-3 60,80 60,102', g:'db'},
  puxada:   {s:'56,19 56,30 58,60 60,14 62,-2 80,60 80,98', e:'56,19 56,30 58,60 50,44 60,30 80,60 80,98', g:'bar', p:[['r',42,62,32,5],['l',56,67,56,104],['k',62,-12,61,-2]]},
  curvada:  {s:'86,36 76,42 52,58 76,58 76,73 62,80 56,102', e:'86,36 76,42 52,58 62,48 70,62 62,80 56,102', g:'bar'},
  baixa:    {s:'46,21 46,32 44,62 62,40 78,44 66,52 90,64', e:'46,21 46,32 44,62 32,44 48,48 66,52 90,64', g:'h', p:[['r',28,66,32,5],['l',94,44,94,80],['k',94,50,62,48]]},
  unilat:   {s:'87,52 76,56 46,60 74,72 74,86 42,82 38,102 / 78,64 80,69 58,69 82,69', e:'87,52 76,56 46,60 60,52 66,64 42,82 38,102 / 78,64 80,69 58,69 82,69', g:'db', p:[['r',50,72,54,5],['l',58,77,58,104],['l',96,77,96,104]]},
  pullover: {s:'56,16 58,26 56,56 72,16 84,6 58,78 56,102', e:'56,16 58,26 56,56 66,40 70,54 58,78 56,102', g:'h', p:[['l',100,-10,100,104],['k',100,-6,84,6]]},
  rosca:    {s:'60,16 60,26 60,56 60,42 62,57 60,78 60,102', e:'60,16 60,26 60,56 60,42 72,31 60,78 60,102', g:'bar'},
  roscaDb:  {s:'60,16 60,26 60,56 60,42 62,57 60,78 60,102', e:'60,16 60,26 60,56 60,42 72,31 60,78 60,102', g:'db'},
  agach:    {s:'60,16 60,26 60,56 50,38 58,25 60,78 60,102', e:'76,43 70,52 56,78 58,62 66,50 78,86 60,102', g:'bar'},
  legpress: {s:'16,57 22,66 44,88 36,82 46,92 50,62 62,70', e:'16,57 22,66 44,88 36,82 46,92 58,72 75,57', p:[['l',16,64,40,94],['l',40,94,62,94],['l',72,52,82,64],['k',44,104,108,40]]},
  extensora:{s:'44,19 44,30 46,58 50,44 56,56 68,58 70,80', e:'44,19 44,30 46,58 50,44 56,56 68,58 90,56', p:[['r',40,60,32,5],['r',34,24,5,38],['l',54,65,54,104]]},
  flexora:  {s:'20,52 30,58 58,58 26,66 18,72 80,58 100,58', e:'20,52 30,58 58,58 26,66 18,72 80,58 86,37', p:[['r',14,63,74,5],['l',24,68,24,104],['l',80,68,80,104]]},
  stiff:    {s:'60,16 60,26 60,56 60,42 62,58 60,78 60,102', e:'86,42 76,46 50,56 76,62 76,77 58,80 56,102', g:'bar'},
  stiffDb:  {s:'60,16 60,26 60,56 60,42 62,58 60,78 60,102', e:'86,42 76,46 50,56 76,62 76,77 58,80 56,102', g:'db'},
  afundo:   {s:'60,20 60,30 60,56 60,44 60,58 70,78 76,102 / 60,44 60,58 50,80 42,102', e:'60,33 60,44 60,72 60,58 60,72 82,74 82,102 / 60,58 60,72 56,96 34,102', g:'db'},
  pantPe:   {s:'60,16 60,26 60,56 60,42 60,56 60,78 60,98', e:'60,9 60,19 60,49 60,35 60,49 61,71 62,92', g:'db', p:[['r',48,98,28,6]]},
  desenv:   {s:'58,23 58,34 58,64 64,49 66,34 80,64 80,100', e:'58,23 58,34 58,64 60,18 60,3 80,64 80,100', g:'db', p:[['r',48,64,32,5],['r',50,28,4,36],['l',62,69,62,104]]},
  lateral:  {s:'60,16 60,26 60,56 52,42 50,56 56,78 54,102 / 68,42 70,56 64,78 66,102', e:'60,16 60,26 60,56 44,27 29,27 56,78 54,102 / 76,27 91,27 64,78 66,102', g:'db'},
  frontal:  {s:'60,16 60,26 60,56 60,42 62,57 60,78 60,102', e:'60,16 60,26 60,56 76,26 91,26 60,78 60,102', g:'db'},
  invertido:{s:'60,14 60,26 60,56 50,30 56,30 50,66 50,100 / 70,30 64,30 70,66 70,100', e:'60,14 60,26 60,56 44,26 28,26 50,66 50,100 / 76,26 92,26 70,66 70,100', g:'h', p:[['r',44,58,32,6],['l',18,-4,18,104],['l',102,-4,102,104]]},
  encolhe:  {s:'60,16 60,28 60,58 52,44 50,58 56,80 54,102 / 68,44 70,58 64,80 66,102', e:'60,13 60,23 60,58 52,38 50,52 56,80 54,102 / 68,38 70,52 64,80 66,102', g:'db'},
  infra:    {s:'18,95 28,98 58,98 42,100 54,100 80,98 102,98', e:'18,95 28,98 58,98 42,100 54,100 62,76 66,54'},
  prancha:  {s:'20,72 30,78 62,86 32,98 46,98 82,92 104,100'},
  goblet:   {s:'60,16 60,26 60,56 66,42 68,32 60,78 60,102', e:'64,41 62,52 56,80 66,64 70,54 78,86 60,102', g:'db'},
  coice:    {s:'72,18 68,28 56,56 78,38 88,46 58,78 58,102 / 78,38 88,46 54,78 52,100', e:'72,18 68,28 56,56 78,38 88,46 58,78 58,102 / 78,38 88,46 36,62 16,56', p:[['l',94,-6,94,104]]},
  adutora:  {s:'60,17 60,28 60,58 48,46 46,58 40,62 38,94 / 72,46 74,58 80,62 82,94', e:'60,17 60,28 60,58 48,46 46,58 54,64 54,96 / 72,46 74,58 66,64 66,96', p:[['r',42,60,36,6]]},
  abdutora: {s:'60,17 60,28 60,58 48,46 46,58 54,64 54,96 / 72,46 74,58 66,64 66,96', e:'60,17 60,28 60,58 48,46 46,58 40,62 38,94 / 72,46 74,58 80,62 82,94', p:[['r',42,60,36,6]]},
  pantSent: {s:'44,19 44,30 44,60 54,44 64,56 66,60 68,96', e:'44,19 44,30 44,60 54,42 64,52 66,55 70,92', p:[['r',36,62,30,5],['r',58,50,18,5],['r',62,98,18,4]]},
  sumo:     {s:'60,16 60,26 60,56 57,42 60,58 46,78 38,102 / 63,42 60,58 74,78 82,102', e:'60,31 60,42 60,72 57,58 60,74 42,78 38,102 / 63,58 60,74 78,78 82,102', g:'db'},
  pelvica:  {s:'18,66 28,68 48,96 38,84 48,92 68,80 74,102', e:'18,66 28,68 52,70 40,74 50,66 72,72 76,102', g:'bar', p:[['r',6,70,26,5],['l',12,75,12,104]]},
  supMaq:   {s:'44,19 44,30 46,60 36,40 52,34 68,60 70,98', e:'44,19 44,30 46,60 60,32 75,32 68,60 70,98', g:'h', p:[['r',40,62,32,5],['r',34,22,5,40],['l',54,67,54,104]]},
  supra:    {s:'20,92 30,96 56,98 42,96 54,96 70,80 84,100', e:'34,77 40,87 56,98 50,88 62,86 70,80 84,100'},
};

// Cada exercício: [nome, séries, repetições, boneco].
// As chaves "lucas" e "esposa" ficam assim para não perder dados salvos.
export const PLANS = {
  lucas: {name: 'Lucas', logins: ['lucas', 'liam'], days: [
    {id:'A', title:'Treino A', focus:'Peito e tríceps', ex:[
      ['Supino reto com barra',4,'8–10','supino'],['Supino inclinado com halteres',3,'10','inclinado'],['Crucifixo na máquina (peck deck)',3,'12','peck'],
      ['Crossover na polia',3,'12','cross'],['Tríceps testa',3,'10','testa'],['Tríceps na polia com corda',3,'12','corda'],['Tríceps francês com halter',3,'12','frances']]},
    {id:'B', title:'Treino B', focus:'Costas e bíceps', ex:[
      ['Puxada frontal',4,'10','puxada'],['Remada curvada com barra',4,'8–10','curvada'],['Remada baixa',3,'12','baixa'],
      ['Remada unilateral com halter',3,'10 cada','unilat'],['Pullover na polia',3,'12','pullover'],['Rosca direta com barra',3,'10','rosca'],['Rosca martelo',3,'12','roscaDb']]},
    {id:'C', title:'Treino C', focus:'Pernas', ex:[
      ['Agachamento livre',4,'8','agach'],['Leg press 45°',4,'10–12','legpress'],['Cadeira extensora',3,'12','extensora'],
      ['Mesa flexora',3,'12','flexora'],['Stiff',3,'10','stiff'],['Afundo (passada)',3,'10 cada','afundo'],['Panturrilha em pé',4,'15','pantPe']]},
    {id:'D', title:'Treino D', focus:'Ombros e abdômen', ex:[
      ['Desenvolvimento com halteres',4,'10','desenv'],['Elevação lateral',4,'12–15','lateral'],['Elevação frontal',3,'12','frontal'],
      ['Crucifixo invertido',3,'12','invertido'],['Encolhimento com halteres',3,'12','encolhe'],['Abdominal infra',3,'15','infra'],['Prancha (segundos)',3,'45s','prancha']]},
  ]},
  esposa: {name: 'Beatriz', logins: ['beatriz', 'bia'], days: [
    {id:'I1', title:'Inferiores 1', focus:'Quadríceps e glúteo', ex:[
      ['Agachamento goblet (com halter)',3,'12','goblet'],['Leg press 45°',3,'12','legpress'],['Cadeira extensora',3,'12','extensora'],
      ['Agachamento sumô com halter',3,'12','sumo'],['Glúteo na polia (coice)',3,'12 cada','coice'],['Cadeira adutora',3,'15','adutora'],['Panturrilha sentada',3,'15','pantSent']]},
    {id:'S1', title:'Superiores 1', focus:'Costas, peito e braços', ex:[
      ['Puxada frontal',3,'12','puxada'],['Remada baixa',3,'12','baixa'],['Supino na máquina',3,'12','supMaq'],
      ['Crucifixo na máquina',3,'12','peck'],['Rosca direta com halteres',3,'12','roscaDb'],['Tríceps na polia com corda',3,'12','corda'],['Abdominal supra',3,'15','supra']]},
    {id:'I2', title:'Inferiores 2', focus:'Posterior e glúteo', ex:[
      ['Elevação pélvica',3,'12','pelvica'],['Stiff com halteres',3,'12','stiffDb'],['Mesa flexora',3,'12','flexora'],
      ['Cadeira abdutora',3,'15','abdutora'],['Afundo (passada)',3,'10 cada','afundo'],['Panturrilha em pé',3,'15','pantPe'],['Abdominal infra',3,'15','infra']]},
    {id:'S2', title:'Superiores 2', focus:'Ombros, costas e abdômen', ex:[
      ['Desenvolvimento com halteres',3,'12','desenv'],['Elevação lateral',3,'12','lateral'],['Elevação frontal',3,'12','frontal'],
      ['Remada unilateral com halter',3,'12 cada','unilat'],['Rosca martelo',3,'12','roscaDb'],['Tríceps francês com halter',3,'12','frances'],['Prancha (segundos)',3,'30s','prancha']]},
  ]},
};

export const CARDIO = {id:'CARDIO', title:'Cardio', focus:'Treino extra'};
export const CTYPES = ['Esteira','Bicicleta ergométrica','Caminhada','Corrida','Elíptico','Escada','Remo','Pular corda','Natação','Outro'];
