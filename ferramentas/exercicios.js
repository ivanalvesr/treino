'use strict';
const F = require('./figura.js');
const { ln, rct, circ, bar, db, cable, arrow, pth } = F;
const A = require('./corpo.js');   // aparelhos e corpo detalhado das animacoes

const CHAO = ln([22, 182], [178, 182]);

/* banco inclinado: duas linhas paralelas (espessura do estofado) + apoio */
const BANCO_INC = ln([98,132],[58,84]) + ln([104,136],[64,88]) + ln([96,130],[132,134]) + ln([70,96],[70,182]) + ln([122,134],[122,182]);

/* Cada exercicio:
   id, title, names[] (nomes no WORKOUTS que usam este simbolo)
   opt   : {front:true} vista frontal, {face:[x,y]} lado do peito
   eq    : equipamento estatico (linha fina)
   ini   : pose inicial (opacidade reduzida) + iniEq(skel)
   fim   : pose final + fimEq(skel)
   seta  : [de, controle, para]
   anim  : movimento do desenho; opcoes em anima.js                          */
const EX = [

/* ================= PERNAS: agachar / empurrar ================= */
{ id:'ex-hack-squat', title:'Hack squat', names:['Hack squat'],
  eq: ln([52,74],[112,182]) + ln([104,176],[178,176]) + CHAO,
  ini:{hip:[74,112], torso:-128, head:-124, femur:14, shin:66, arm:36, fore:70},
  fim:{hip:[104,144], torso:-128, head:-124, femur:-40, shin:74, arm:36, fore:70},
  iniEq: s => ln([58,96],[80,82]), fimEq: s => ln([88,128],[110,114]),
  seta:[[148,44],[178,60],[172,100]],
  /* o corpo desliza paralelo ao encosto (61 graus) com os pes parados */
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[148,165],
    ini:{hip:[88,112], torso:-119, head:-114, arm:50, fore:-80},
    fim:{hip:[106,144.4], torso:-119, head:-114, arm:50, fore:-80},
    fundo: A.chao + A.aco('M30 50L104 184', 5) + A.aco('M104 177H182', 6) + A.aco('M176 180V184M112 180V184', 4),
    /* o carrinho (encosto, ombreira, anilha) anda junto com o tronco */
    eq: (s, p) => { const tr = A.T(s.hip, p.torso); return {
      atras: A.g(tr, A.g('translate(12 -27)', A.disco(12)) + A.estofado(-10,-20,66,7)),
      frente: A.g(tr, A.aco('M51 2L38 23', 4) + A.estofado(48,-14,7,20)) }; } } },

{ id:'ex-agacho-smith', title:'Agachamento no Smith', names:['Agachamento no Smith'],
  eq: ln([50,16],[50,184]) + ln([150,16],[150,184]) + ln([30,184],[170,184]),
  ini:{hip:[96,90], torso:-88, head:-90, femur:86, shin:92, arm:128, fore:-150},
  fim:{hip:[84,130], torso:-72, head:-78, femur:20, shin:118, arm:128, fore:-150},
  iniEq: s => bar(s.shoulder,0,30), fimEq: s => bar(s.shoulder,0,30),
  seta:[[168,64],[184,94],[168,124]],
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[96,174],
    ini:{hip:[96,93], torso:-88, head:-90, arm:110, fore:-62}, fim:{hip:[76,134], torso:-61, head:-74, arm:122, fore:-50},
    fundo: A.chao + A.aco('M92 12V184', 5) + A.aco('M70 184H150', 5),
    eq: s => { const b = F.add(s.shoulder, [-5,-5]); return { atras: A.em(b, A.disco(16)), frente: A.em(b, '<circle class="eixo" r="3.4"/>') }; } } },

{ id:'ex-leg-press', title:'Leg press', names:['Leg press'],
  eq: ln([76,150],[38,128]) + ln([76,152],[114,152]) + ln([114,150],[194,104]) + CHAO,
  ini:{hip:[80,142], torso:-150, head:-146, femur:-75, shin:10, arm:30, fore:20},
  fim:{hip:[80,142], torso:-150, head:-146, femur:-30, shin:-30, arm:30, fore:20},
  iniEq: s => plate(s.ankle,-31), fimEq: s => plate(s.ankle,-31),
  seta:[[110,60],[146,38],[174,44]],
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[[118,120],[147,103.3]],
    ini:{arm:62, fore:10, foot:-120}, fim:{arm:62, fore:10, foot:-120},
    fundo: A.chao + A.aco('M96 164L190 110M150 134V184M62 160V184M50 184H160', 5)
      + A.g(A.T([80,142],-150), A.estofado(-8,-20,64,7)) + A.estofado(72,154,30,7),
    eq: s => ({ atras: A.g(A.T(s.ankle,-30), A.aco('M12 0H26', 5) + A.g('translate(27 0)', A.disco(13)) + A.estofado(9,-20,6,40)) }) } },

{ id:'ex-extensora', title:'Cadeira extensora', names:['Cadeira extensora'],
  eq: ln([42,134],[30,88]) + ln([42,134],[102,134]) + ln([102,134],[102,178]) + CHAO,
  ini:{hip:[60,120], torso:-84, head:-88, femur:2, shin:80, arm:104, fore:96},
  fim:{hip:[60,120], torso:-84, head:-88, femur:2, shin:-6, arm:104, fore:96},
  iniEq: s => pad(s.ankle,80), fimEq: s => pad(s.ankle,-6),
  seta:[[126,174],[156,166],[160,134]],
  anim:{ mus:{forte:['quadriceps'], leve:[]}, pesolto:0,
    ini:{hip:[62,126], torso:-78, head:-84, femur:2, shin:84, arm:104, fore:60}, fim:{hip:[62,126], torso:-78, head:-84, femur:2, shin:2, arm:104, fore:60},
    fundo: A.chao + A.aco('M72 144V184M46 184H112M98 142V184', 5) + A.estofado(46,137,54,7) + A.g(A.T([62,126],-78), A.estofado(-4,-20,54,7)),
    eq: (s, p) => ({ atras: A.g(A.T(s.knee, p.shin), A.aco('M0 3H34V-10', 4)), frente: A.g(A.T(s.knee, p.shin), A.g('translate(34 -11)', A.rolo)) }) } },

/* ================= PERNAS: dobradica / posterior ================= */
{ id:'ex-stiff-halteres', title:'Stiff com halteres', names:['Stiff com halteres'],
  eq: CHAO,
  ini:{hip:[96,92], torso:-86, head:-88, femur:88, shin:91, arm:93, fore:91},
  fim:{hip:[84,94], torso:-22, head:-32, femur:86, shin:96, arm:85, fore:88},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[152,60],[178,86],[164,122]],
  anim:{ mus:{forte:['isquios'], leve:['gluteo','lombar']}, pe:[96,174],
    ini:{hip:[96,93], torso:-88, head:-90, arm:90, fore:86}, fim:{hip:[80,97], torso:-14, head:-22, arm:106, fore:98},
    fundo: A.chao, eq: s => ({ atras: A.em(F.add(s.hand,[6,-3]), A.halter), meio: A.em(s.hand, A.halter) }) } },

{ id:'ex-stiff-barra', title:'Stiff na barra ou Smith', names:['Stiff na barra ou Smith'],
  eq: CHAO,
  ini:{hip:[96,92], torso:-86, head:-88, femur:88, shin:91, arm:93, fore:91},
  fim:{hip:[84,94], torso:-22, head:-32, femur:86, shin:96, arm:85, fore:88},
  iniEq: s => bar(s.hand,0,24), fimEq: s => bar(s.hand,0,24),
  seta:[[152,60],[178,86],[164,122]],
  anim:{ mus:{forte:['isquios'], leve:['gluteo','lombar']}, pe:[96,174],
    ini:{hip:[96,93], torso:-88, head:-90, arm:84, fore:80}, fim:{hip:[80,97], torso:-14, head:-22, arm:106, fore:98},
    fundo: A.chao, eq: s => ({ atras: A.em(F.add(s.hand,[9,-5]), A.disco(15)), meio: A.em(s.hand, A.disco(15)), frente: A.em(s.hand, '<circle class="eixo" r="2.6"/>') }) } },

{ id:'ex-mesa-flexora', title:'Mesa flexora', names:['Mesa flexora'],
  face:[0,1],
  eq: ln([26,142],[142,142]) + ln([40,142],[40,182]) + ln([128,142],[128,182]) + CHAO,
  ini:{hip:[92,126], torso:176, head:174, femur:-4, shin:-6, arm:45, fore:-10},
  fim:{hip:[92,126], torso:176, head:174, femur:-4, shin:-76, arm:45, fore:-10},
  iniEq: s => pad(s.ankle,-6), fimEq: s => pad(s.ankle,-76),
  seta:[[178,128],[186,98],[158,78]],
  anim:{ mus:{forte:['isquios'], leve:['panturrilha']}, face:-1, pesolto:20,
    ini:{hip:[88,126], torso:180, head:186, femur:-2, shin:-3, arm:70, fore:165}, fim:{hip:[88,126], torso:180, head:186, femur:-2, shin:-104, arm:70, fore:165},
    fundo: A.chao + A.aco('M48 144V184M112 144V184M36 184H140', 5) + A.estofado(26,138,102,7),
    eq: (s, p) => ({ atras: A.g(A.T(s.knee, p.shin, -1), A.aco('M0 2H34V9', 4)), frente: A.g(A.T(s.knee, p.shin, -1), A.g('translate(34 11)', A.rolo)) }) } },

{ id:'ex-flexora-sentada', title:'Flexora sentada', names:['Flexora sentada'],
  eq: ln([44,132],[34,86]) + ln([44,132],[110,132]) + ln([110,132],[110,178]) + CHAO,
  ini:{hip:[68,120], torso:-82, head:-86, femur:2, shin:-8, arm:102, fore:96},
  fim:{hip:[68,120], torso:-82, head:-86, femur:2, shin:74, arm:102, fore:96},
  iniEq: s => pad(s.ankle,-8), fimEq: s => pad(s.ankle,74),
  seta:[[168,116],[184,142],[160,166]],
  anim:{ mus:{forte:['isquios'], leve:['panturrilha']}, pesolto:0,
    ini:{hip:[62,126], torso:-78, head:-84, femur:2, shin:3, arm:80, fore:14}, fim:{hip:[62,126], torso:-78, head:-84, femur:2, shin:92, arm:80, fore:14},
    fundo: A.chao + A.aco('M72 144V184M46 184H112M98 142V184', 5) + A.estofado(46,137,50,7) + A.g(A.T([62,126],-78), A.estofado(-4,-20,54,7)),
    eq: (s, p) => ({ atras: A.g(A.T(s.knee, p.shin), A.aco('M0 0H34V10', 4)), frente: A.estofado(84,109,22,8) + A.g(A.T(s.knee, p.shin), A.g('translate(34 11)', A.rolo)) }) } },

{ id:'ex-panturrilha-pe', title:'Panturrilha em pé', names:['Panturrilha em pé'],
  eq: rct(80,170,38,10) + ln([146,52],[146,180]) + CHAO,
  ini:{hip:[92,86], torso:-88, head:-90, femur:88, shin:91, arm:34, fore:4, foot:10, drop:6},
  fim:{hip:[92,72], torso:-88, head:-90, femur:88, shin:91, arm:34, fore:4, foot:42, drop:11},
  seta:[[62,140],[46,112],[62,84]],
  anim:{ mus:{forte:['panturrilha'], leve:[]}, ponta:[112,174], sobe:true,
    ini:{torso:-88, head:-90, femur:92, shin:92, arm:50, fore:-60, foot:-16}, fim:{torso:-88, head:-90, femur:85, shin:85, arm:50, fore:-60, foot:36},
    fundo: A.chao + A.estofado(102,174,30,9) + A.aco('M156 20V184M136 184H176', 5),
    eq: (s, p) => { const o = F.add(s.shoulder,[8,-7]); return { atras: A.aco(`M${F.n(o[0])} ${F.n(o[1])}L156 60`, 5) + A.em([156,60], A.disco(5)),
      frente: A.g(A.T(s.hip, p.torso), A.aco('M50 4L40 24', 4) + A.estofado(47,-13,7,20)) }; } } },

{ id:'ex-panturrilha-sentada', title:'Panturrilha sentada', names:['Panturrilha sentada'],
  eq: ln([38,128],[92,128]) + ln([38,128],[30,92]) + rct(94,166,36,10) + CHAO,
  ini:{hip:[62,116], torso:-86, head:-90, femur:0, shin:88, arm:100, fore:70, foot:8, drop:10},
  fim:{hip:[62,116], torso:-86, head:-90, femur:0, shin:88, arm:100, fore:70, foot:44, drop:10},
  fimEq: s => rct(88,100,32,12),
  seta:[[150,168],[168,146],[150,126]],
  anim:{ mus:{forte:['panturrilha'], leve:[]}, ponta:[112,174],
    ini:{hip:[60,126], torso:-86, head:-90, femur:0, shin:88, foot:-14}, fim:{hip:[60,126], torso:-86, head:-90, femur:0, shin:88, foot:32},
    maoEm: (s, p) => F.add(F.add(s.hip, F.mul(F.dir(p.femur), 34)), [0,-20]), ladoMao:1,
    fundo: A.chao + A.estofado(102,174,30,9) + A.estofado(42,137,44,7) + A.aco('M62 144V184M44 184H168M160 184V132', 5),
    eq: (s, p) => { const j = F.add(F.add(s.hip, F.mul(F.dir(p.femur), 36)), [2,-15]); return {
      atras: A.aco(`M${F.n(j[0])} ${F.n(j[1])}L160 132`, 5) + A.em([(j[0]+160)/2+6, (j[1]+132)/2-1], A.disco(13)), meio: A.em(j, A.estofado(-12,-5,24,9)) }; } } },

/* ================= EMPURRAR ================= */
{ id:'ex-supino-inc-halteres', title:'Supino inclinado com halteres', names:['Supino inclinado com halteres'],
  eq: BANCO_INC + CHAO,
  ini:{hip:[104,116], torso:-130, head:-126, femur:20, shin:80, arm:55, fore:-30},
  fim:{hip:[104,116], torso:-130, head:-126, femur:20, shin:80, arm:-40, fore:-40},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[152,96],[172,68],[156,40]] },

{ id:'ex-supino-maquina', title:'Supino máquina', names:['Supino máquina','Chest press máquina'],
  eq: ln([48,128],[38,82]) + ln([48,128],[104,128]) + ln([150,56],[150,178]) + CHAO,
  ini:{hip:[66,126], torso:-88, head:-90, femur:4, shin:84, arm:32, fore:-24},
  fim:{hip:[66,126], torso:-88, head:-90, femur:4, shin:84, arm:2, fore:-2},
  iniEq: s => grip(s.hand), fimEq: s => grip(s.hand) + ln([s.hand[0],s.hand[1]-12],[150,66]),
  seta:[[106,52],[136,40],[160,54]] },

{ id:'ex-supino-inc-maquina', title:'Supino inclinado máquina', names:['Supino inclinado máquina'],
  eq: ln([46,126],[30,78]) + ln([46,126],[104,126]) + ln([152,34],[152,178]) + ln([152,44],[128,44]) + CHAO,
  ini:{hip:[64,124], torso:-84, head:-88, femur:4, shin:84, arm:40, fore:-52},
  fim:{hip:[64,124], torso:-84, head:-88, femur:4, shin:84, arm:-40, fore:-40},
  iniEq: s => grip(s.hand), fimEq: s => grip(s.hand) + ln([s.hand[0]+4,s.hand[1]-8],[150,46]),
  seta:[[150,110],[174,84],[158,54]] },

{ id:'ex-desenvolvimento-maquina', title:'Desenvolvimento máquina', names:['Desenvolvimento máquina'],
  eq: ln([48,130],[38,84]) + ln([48,130],[104,130]) + ln([132,18],[132,60]) + CHAO,
  ini:{hip:[66,128], torso:-88, head:-90, femur:4, shin:84, arm:74, fore:-72},
  fim:{hip:[66,128], torso:-88, head:-90, femur:4, shin:84, arm:-72, fore:-80},
  iniEq: s => grip(s.hand), fimEq: s => grip(s.hand),
  seta:[[128,92],[152,68],[140,38]] },

/* ================= PUXAR ================= */
{ id:'ex-puxada-frontal', title:'Puxada frontal pronada', names:['Puxada frontal pronada'],
  eq: ln([30,14],[150,14]) + circ([96,22],7) + ln([48,132],[110,132]) + ln([48,132],[40,96]) + rct(86,118,30,10) + CHAO,
  ini:{hip:[72,128], torso:-80, head:-84, femur:2, shin:80, arm:-74, fore:-80},
  fim:{hip:[72,128], torso:-80, head:-84, femur:2, shin:80, arm:104, fore:-54},
  iniEq: s => bar(s.hand,0,26) + cable([[s.hand[0],s.hand[1]],[96,29]]),
  fimEq: s => bar(s.hand,0,26) + cable([[s.hand[0],s.hand[1]],[96,29]]),
  seta:[[150,46],[168,72],[150,98]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost']}, mao:true,
    ini:{hip:[72,133]}, fim:{hip:[72,133]},
    fundo: A.chao + A.aco('M84 14H168V184', 5) + A.aco('M76 150V184M62 184H92', 5) + A.estofado(48,144,56,7)
      + A.aco('M157 24V180M177 24V180', 2) + A.em([96,22], A.disco(7)) + A.em([167,22], A.disco(7)),
    eq: s => { const sobe = (s.hand[1] - 37) * 0.7, y = 112 - sobe; return {
      atras: A.aco('M157 142H177M157 150H177M157 158H177M157 166H177M157 174H177', 6)
        + A.em([167, y], '<rect class="disco" x="-11" y="0" width="22" height="26" rx="2"/>' + A.aco('M-10 9H10M-10 17H10', 2))
        + A.aco(`M167 22L167 ${F.n(y)}`, 2) + A.aco('M96 15H167', 2),
      meio: A.aco(`M96 29L${F.n(s.hand[0])} ${F.n(s.hand[1])}`, 2) + A.em(s.hand, A.aco('M-24 19L-17 9L17 -9L25 -7', 5)),
      frente: A.em([104,117], A.disco(7)) }; } } },

{ id:'ex-puxada-neutra', title:'Puxada neutra', names:['Puxada neutra'],
  eq: ln([30,14],[150,14]) + circ([96,22],7) + ln([48,132],[110,132]) + ln([48,132],[40,96]) + rct(86,118,30,10) + CHAO,
  ini:{hip:[72,128], torso:-80, head:-84, femur:2, shin:80, arm:-74, fore:-80},
  fim:{hip:[72,128], torso:-80, head:-84, femur:2, shin:80, arm:104, fore:-54},
  iniEq: s => triHandle(s.hand) + cable([[s.hand[0],s.hand[1]-10],[96,29]]),
  fimEq: s => triHandle(s.hand) + cable([[s.hand[0],s.hand[1]-10],[96,29]]),
  seta:[[150,46],[168,72],[150,98]] },

{ id:'ex-remada-baixa', title:'Remada baixa neutra', names:['Remada baixa neutra'],
  eq: ln([38,140],[104,140]) + rct(148,148,24,28) + rct(136,158,18,8) + CHAO,
  ini:{hip:[64,134], torso:-86, head:-88, femur:-6, shin:26, arm:4, fore:-2},
  fim:{hip:[64,134], torso:-86, head:-88, femur:-6, shin:26, arm:128, fore:-4},
  iniEq: s => triHandle(s.hand) + cable([[s.hand[0]+8,s.hand[1]],[152,158]]),
  fimEq: s => triHandle(s.hand) + cable([[s.hand[0]+8,s.hand[1]],[152,158]]),
  seta:[[148,86],[120,72],[92,88]] },

{ id:'ex-remada-apoiada', title:'Remada com peito apoiado', names:['Remada com peito apoiado'],
  eq: ln([92,105],[132,85]) + ln([95,111],[135,91]) + ln([112,100],[112,180]) + CHAO,
  ini:{hip:[86,92], torso:-50, head:-46, femur:88, shin:92, arm:88, fore:86},
  fim:{hip:[86,92], torso:-50, head:-46, femur:88, shin:92, arm:140, fore:60},
  iniEq: s => bar(s.hand,90,16), fimEq: s => bar(s.hand,90,16),
  seta:[[150,144],[142,116],[112,110]] },

/* ================= OMBROS ================= */
{ id:'ex-elev-lateral', title:'Elevação lateral', names:['Elevação lateral'],
  front:true, eq: CHAO,
  ini:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:100, fore:94,
       femur2:84, shin2:88, arm2:80, fore2:86},
  fim:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:172, fore:178,
       femur2:84, shin2:88, arm2:8, fore2:2},
  iniEq: s => db(s.hand,90) + db(s.hand2,90), fimEq: s => db(s.hand,90) + db(s.hand2,90),
  seta:[[40,120],[24,92],[40,66]] },

{ id:'ex-elev-lateral-polia', title:'Elevação lateral na polia', names:['Elevação lateral na polia'],
  front:true, eq: rct(12,148,20,30) + CHAO,
  ini:{hip:[104,100], torso:-90, head:-90, femur:96, shin:92, arm:100, fore:94,
       femur2:84, shin2:88, arm2:80, fore2:86},
  fim:{hip:[104,100], torso:-90, head:-90, femur:96, shin:92, arm:172, fore:178,
       femur2:84, shin2:88, arm2:8, fore2:2},
  iniEq: s => cable([[s.hand[0],s.hand[1]],[22,152]]),
  fimEq: s => cable([[s.hand[0],s.hand[1]],[22,152]]),
  seta:[[62,120],[46,92],[58,64]] },

{ id:'ex-elev-lateral-maquina', title:'Elevação lateral máquina', names:['Elevação lateral máquina'],
  front:true, eq: rct(78,108,44,10) + ln([84,118],[84,178]) + ln([116,118],[116,178]) + CHAO,
  ini:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:104, fore:98,
       femur2:84, shin2:88, arm2:76, fore2:82},
  fim:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:170, fore:176,
       femur2:84, shin2:88, arm2:10, fore2:4},
  iniEq: s => padArm(s.elbow) + padArm(s.elbow2),
  fimEq: s => padArm(s.elbow) + padArm(s.elbow2),
  seta:[[44,116],[28,90],[44,64]] },

{ id:'ex-crucifixo-inverso', title:'Crucifixo inverso', names:['Crucifixo inverso'],
  front:true, eq: rct(78,112,44,10) + ln([84,122],[84,178]) + ln([116,122],[116,178]) + CHAO,
  ini:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:146, fore:34,
       femur2:84, shin2:88, arm2:34, fore2:146},
  fim:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:185, fore:175,
       femur2:84, shin2:88, arm2:-5, fore2:5},
  iniEq: s => grip(s.hand) + grip(s.hand2), fimEq: s => grip(s.hand) + grip(s.hand2),
  seta:[[150,52],[172,64],[176,90]] },

{ id:'ex-face-pull', title:'Face pull', names:['Face pull'],
  eq: ln([172,12],[172,34]) + circ([172,40],7) + CHAO,
  ini:{hip:[76,98], torso:-88, head:-90, femur:88, shin:92, arm:22, fore:18},
  fim:{hip:[76,98], torso:-88, head:-90, femur:88, shin:92, arm:-36, fore:194},
  iniEq: s => cable([[s.hand[0],s.hand[1]],[168,44]]), fimEq: s => rope(s.hand,[168,44]),
  seta:[[146,86],[124,98],[104,84]] },

/* ================= BICEPS ================= */
{ id:'ex-rosca-direta', title:'Rosca direta', names:['Rosca direta'],
  eq: CHAO,
  ini:{hip:[96,92], torso:-88, head:-90, femur:88, shin:91, arm:94, fore:88},
  fim:{hip:[96,92], torso:-88, head:-90, femur:88, shin:91, arm:98, fore:-48},
  iniEq: s => bar(s.hand,0,24), fimEq: s => bar(s.hand,0,24),
  seta:[[148,112],[168,88],[152,62]],
  anim:{ mus:{forte:['biceps'], leve:['flexores']}, fundo: A.chao,
    eq: s => ({ atras: A.em(F.add(s.hand,[9,-5]), A.disco(14)),
      meio: A.em(s.hand, A.disco(14)), frente: A.em(s.hand, '<circle class="eixo" r="2.6"/>') }) } },

{ id:'ex-rosca-martelo', title:'Rosca martelo', names:['Rosca martelo'],
  eq: CHAO,
  ini:{hip:[96,92], torso:-88, head:-90, femur:88, shin:91, arm:94, fore:88},
  fim:{hip:[96,92], torso:-88, head:-90, femur:88, shin:91, arm:98, fore:-48},
  iniEq: s => db(s.hand,90), fimEq: s => db(s.hand,-50),
  seta:[[148,112],[168,88],[152,62]] },

{ id:'ex-rosca-scott', title:'Rosca Scott', names:['Rosca Scott'],
  eq: ln([76,96],[126,132]) + ln([50,132],[96,132]) + ln([50,132],[42,98]) + ln([104,132],[104,178]) + CHAO,
  ini:{hip:[68,122], torso:-84, head:-88, femur:4, shin:82, arm:36, fore:30},
  fim:{hip:[68,122], torso:-84, head:-88, femur:4, shin:82, arm:36, fore:-64},
  iniEq: s => bar(s.hand,0,20), fimEq: s => bar(s.hand,0,20),
  seta:[[160,120],[176,94],[158,68]] },

{ id:'ex-rosca-inclinada', title:'Rosca inclinada', names:['Rosca inclinada'],
  eq: BANCO_INC + CHAO,
  ini:{hip:[104,116], torso:-130, head:-126, femur:20, shin:80, arm:100, fore:95},
  fim:{hip:[104,116], torso:-130, head:-126, femur:20, shin:80, arm:100, fore:-30},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[40,140],[26,114],[44,90]] },

/* ================= TRICEPS ================= */
{ id:'ex-triceps-polia', title:'Tríceps na polia', names:['Tríceps na polia'],
  eq: ln([40,14],[160,14]) + circ([112,22],7) + CHAO,
  ini:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:-58},
  fim:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:74},
  iniEq: s => bar(s.hand,0,18) + cable([[s.hand[0],s.hand[1]],[112,29]]),
  fimEq: s => bar(s.hand,0,18) + cable([[s.hand[0],s.hand[1]],[112,29]]),
  seta:[[152,72],[172,96],[156,124]] },

{ id:'ex-triceps-corda', title:'Tríceps corda', names:['Tríceps corda'],
  eq: ln([40,14],[160,14]) + circ([112,22],7) + CHAO,
  ini:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:-58},
  fim:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:74},
  iniEq: s => rope(s.hand,[112,29]), fimEq: s => rope(s.hand,[112,29]),
  seta:[[152,72],[172,96],[156,124]] },

{ id:'ex-triceps-unilateral', title:'Tríceps polia unilateral', names:['Tríceps polia unilateral'],
  eq: ln([40,14],[160,14]) + circ([112,22],7) + CHAO,
  ini:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:-58},
  fim:{hip:[92,94], torso:-88, head:-90, femur:88, shin:91, arm:82, fore:74},
  iniEq: s => grip(s.hand) + cable([[s.hand[0],s.hand[1]],[112,29]]),
  fimEq: s => grip(s.hand) + cable([[s.hand[0],s.hand[1]],[112,29]]),
  seta:[[152,72],[172,96],[156,124]] },

{ id:'ex-triceps-testa-alta', title:'Tríceps acima da cabeça', names:['Tríceps acima da cabeça'],
  eq: CHAO,
  ini:{hip:[96,94], torso:-88, head:-90, femur:88, shin:91, arm:-74, fore:150},
  fim:{hip:[96,94], torso:-88, head:-90, femur:88, shin:91, arm:-74, fore:-78},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[148,54],[170,40],[172,16]] },

/* ================= CORE ================= */
{ id:'ex-ab-wheel', title:'Ab wheel', names:['Ab wheel'],
  eq: CHAO,
  ini:{hip:[104,124], torso:-58, head:-54, femur:150, shin:20, arm:28, fore:44},
  fim:{hip:[100,146], torso:-14, head:-10, femur:174, shin:8, arm:6, fore:10},
  iniEq: s => wheel(s.hand), fimEq: s => wheel(s.hand),
  seta:[[82,60],[124,48],[160,72]] },

{ id:'ex-abdominal-polia', title:'Abdominal na polia', names:['Abdominal na polia'],
  eq: ln([40,14],[160,14]) + circ([120,22],7) + CHAO,
  ini:{hip:[86,130], torso:-84, head:-88, femur:158, shin:14, arm:-42, fore:-118},
  fim:{hip:[86,130], torso:-38, head:-30, femur:158, shin:14, arm:-14, fore:-128},
  iniEq: s => rope(s.headC,[120,29]), fimEq: s => rope(s.headC,[120,29]),
  seta:[[152,72],[168,100],[148,124]] }
,

/* ================= TROCAS PARA ESTIMULOS DISTINTOS ================= */
{ id:'ex-peck-deck', title:'Crucifixo na máquina (peck deck)', names:['Crucifixo na máquina (peck deck)'],
  eq: ln([48,128],[38,82]) + ln([48,128],[104,128]) + CHAO,
  ini:{hip:[66,126], torso:-88, head:-90, femur:4, shin:84, arm:165, fore:-90},
  fim:{hip:[66,126], torso:-88, head:-90, femur:4, shin:84, arm:5, fore:-90},
  iniEq: s => padArm([ (s.elbow[0]+s.hand[0])/2, (s.elbow[1]+s.hand[1])/2 ]) + ln([(s.elbow[0]+s.hand[0])/2, s.hand[1]+8],[(s.elbow[0]+s.hand[0])/2, 178]),
  fimEq: s => padArm([ (s.elbow[0]+s.hand[0])/2, (s.elbow[1]+s.hand[1])/2 ]) + ln([(s.elbow[0]+s.hand[0])/2, s.hand[1]+8],[(s.elbow[0]+s.hand[0])/2, 178]),
  seta:[[44,34],[80,14],[118,34]] },

{ id:'ex-mergulho', title:'Mergulho nas paralelas', names:['Mergulho nas paralelas'],
  eq: ln([56,110],[150,110]) + ln([64,110],[64,182]) + ln([142,110],[142,182]) + CHAO,
  ini:{hip:[98,100], torso:-90, head:-90, femur:80, shin:160, arm:90, fore:90, foot:200, drop:2},
  fim:{hip:[104,116], torso:-80, head:-78, femur:80, shin:160, arm:135, fore:62, foot:200, drop:2},
  seta:[[168,66],[178,92],[168,120]] },

{ id:'ex-hip-thrust', title:'Elevação pélvica (hip thrust)', names:['Elevação pélvica (hip thrust)'],
  eq: rct(18,112,44,40,3) + CHAO,
  ini:{hip:[92,147], torso:-135, head:-150, femur:-17, shin:102, arm:-100, fore:-40, foot:0, drop:4},
  fim:{hip:[105,118], torso:183, head:200, femur:29, shin:116, arm:-100, fore:-40, foot:0, drop:4},
  iniEq: s => bar([s.hip[0]+6, s.hip[1]-14],0,22), fimEq: s => bar([s.hip[0]+6, s.hip[1]-14],0,22),
  seta:[[166,156],[178,132],[166,106]],
  anim:{ mus:{forte:['gluteo'], leve:['isquios','quadriceps']}, pe:[138,175],
    ini:{hip:[87,157], torso:-140.5, head:-128}, fim:{hip:[96,129], torso:-179, head:-160},
    maoEm: s => F.add(s.hip, [2,-19]), ladoMao:1,
    fundo: A.chao + A.aco('M30 148V184M54 148V184', 5) + A.estofado(20,140,44,10),
    eq: s => { const b = F.add(s.hip, [5,-20]); return { atras: A.em(F.add(b,[8,-5]), A.disco(16)), meio: A.em(b, A.disco(16)), frente: A.em(b, '<circle class="eixo" r="2.6"/>') }; } } },

{ id:'ex-agacho-bulgaro', title:'Agachamento búlgaro', names:['Agachamento búlgaro'],
  eq: rct(16,150,42,10) + ln([24,160],[24,182]) + ln([50,160],[50,182]) + CHAO,
  ini:{hip:[96,90], torso:-86, head:-88, femur:80, shin:95, arm:92, fore:90,
       femur2:130, shin2:138, foot2:200, drop2:2},
  fim:{hip:[92,120], torso:-80, head:-84, femur:32, shin:134, arm:92, fore:90,
       femur2:109, shin2:196, foot2:200, drop2:2},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[156,78],[172,104],[158,132]],
  anim:{ mus:{forte:['quadriceps','gluteo'], leve:['isquios']}, pe:[108,175], pe2:[42,140], pesolto2:55,
    ini:{hip:[96,95], torso:-84, head:-88, arm:92, fore:88}, fim:{hip:[86,128], torso:-74, head:-82, arm:92, fore:88},
    fundo: A.chao + A.aco('M20 156V184M50 156V184', 5) + A.estofado(12,149,46,8),
    eq: s => ({ atras: A.em(F.add(s.hand,[6,-3]), A.halter), meio: A.em(s.hand, A.halter) }) } },

{ id:'ex-triceps-testa', title:'Tríceps testa com barra', names:['Tríceps testa com barra'],
  face:[0,-1],
  eq: ln([30,137],[152,137]) + ln([44,137],[44,182]) + ln([138,137],[138,182]) + CHAO,
  ini:{hip:[110,126], torso:180, head:180, femur:0, shin:90, arm:-90, fore:200, foot:90, drop:0},
  fim:{hip:[110,126], torso:180, head:180, femur:0, shin:90, arm:-90, fore:-90, foot:90, drop:0},
  iniEq: s => bar(s.hand,0,16), fimEq: s => bar(s.hand,0,16),
  seta:[[26,66],[42,44],[74,50]] },

{ id:'ex-triceps-coice', title:'Tríceps coice na polia', names:['Tríceps coice na polia'],
  eq: ln([176,60],[176,182]) + circ([172,150],7) + CHAO,
  ini:{hip:[88,94], torso:-40, head:-36, femur:92, shin:88, arm:150, fore:90},
  fim:{hip:[88,94], torso:-40, head:-36, femur:92, shin:88, arm:150, fore:170},
  iniEq: s => cable([[s.hand[0],s.hand[1]],[168,148]]) + grip(s.hand),
  fimEq: s => cable([[s.hand[0],s.hand[1]],[168,148]]) + grip(s.hand),
  seta:[[104,124],[80,130],[60,104]] }
,

/* ================= SUBSTITUTOS ================= */
{ id:'ex-hiperextensao', title:'Hiperextensão no banco 45°', names:['Hiperextensão no banco 45°'],
  face:[1,1],
  eq: ln([106,114],[46,174]) + ln([112,120],[52,180]) + ln([76,146],[76,180]) +
      pad([36.6,163.4],135) + CHAO,
  ini:{hip:[96,104], torso:85, head:80, femur:135, shin:135, arm:10, fore:170},
  fim:{hip:[96,104], torso:-45, head:-40, femur:135, shin:135, arm:20, fore:160},
  seta:[[152,158],[178,130],[168,92]],
  anim:{ mus:{forte:['isquios','gluteo'], leve:['lombar']}, pesolto:0,
    ini:{torso:76, head:72, arm:241, fore:91}, fim:{torso:-45, head:-45, arm:120, fore:-30},
    fundo: A.chao + A.aco('M112 122L48 184M100 134V184M80 184H122', 5) + A.g(A.T([96,104],135), A.estofado(2,-21,26,9)),
    eq: (s, p) => ({ frente: A.g(A.T(s.knee, p.shin), A.g('translate(33 11)', A.rolo)) }) } },

{ id:'ex-afundo', title:'Afundo com halteres', names:['Afundo com halteres'],
  eq: CHAO,
  ini:{hip:[96,92], torso:-86, head:-88, femur:72, shin:100, arm:92, fore:90,
       femur2:118, shin2:110, foot2:20, drop2:4},
  fim:{hip:[94,116], torso:-84, head:-86, femur:28, shin:98, arm:92, fore:90,
       femur2:106, shin2:150, foot2:28, drop2:3},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[156,80],[172,106],[158,134]],
  anim:{ mus:{forte:['quadriceps','gluteo'], leve:['isquios']}, pe:[116,175], pe2:[46,171.5],
    ini:{hip:[88,103], torso:-87, head:-90, arm:92, fore:88, foot2:40}, fim:{hip:[88,133], torso:-85, head:-89, arm:92, fore:88, foot2:40},
    fundo: A.chao, eq: s => ({ atras: A.em(F.add(s.hand,[6,-3]), A.halter), meio: A.em(s.hand, A.halter) }) } }
,

/* ================= GLUTEOS (programa feminino) ================= */
{ id:'ex-abdutora', title:'Cadeira abdutora', names:['Cadeira abdutora'],
  front:true,
  eq: rct(82,34,36,62,6) + rct(74,98,52,11,4) + ln([84,109],[84,178]) + ln([116,109],[116,178]) + CHAO,
  ini:{hip:[100,92], torso:-90, head:-90, femur:97, shin:95, arm:152, fore:112,
       femur2:83, shin2:85, arm2:28, fore2:68},
  fim:{hip:[100,92], torso:-90, head:-90, femur:122, shin:100, arm:152, fore:112,
       femur2:58, shin2:80, arm2:28, fore2:68},
  iniEq: s => padArm(s.knee) + padArm(s.knee2),
  fimEq: s => padArm(s.knee) + padArm(s.knee2),
  seta:[[130,126],[158,116],[184,130]] },

{ id:'ex-gluteo-coice', title:'Coice na polia (extensão de quadril)', names:['Coice na polia (extensão de quadril)'],
  face:-1,
  eq: ln([30,44],[30,180]) + circ([170,162],7) + ln([178,146],[178,180]) + CHAO,
  ini:{hip:[88,96], torso:-100, head:-104, femur:85, shin:90, arm:190, fore:170,
       femur2:92, shin2:90},
  fim:{hip:[88,96], torso:-104, head:-108, femur:50, shin:45, arm:190, fore:170,
       femur2:92, shin2:90},
  iniEq: s => grip(s.ankle) + cable([[s.ankle[0],s.ankle[1]],[166,162]]),
  fimEq: s => grip(s.ankle) + cable([[s.ankle[0],s.ankle[1]],[166,162]]),
  seta:[[112,180],[148,178],[158,142]],
  anim:{ mus:{forte:['gluteo'], leve:['isquios']}, pe2:[100,177], pesolto:0,
    ini:{hip:[100,96], torso:-72, head:-78, femur:74, shin:108, femur2:88, shin2:92}, fim:{hip:[100,96], torso:-62, head:-72, femur:124, shin:138, femur2:88, shin2:92},
    maoEm: () => [150,80], ladoMao:1,
    fundo: A.chao + A.aco('M158 14V184M136 184H180', 5) + A.em([158,170], A.disco(7)) + A.aco('M158 80H148', 5),
    eq: (s, p) => ({ atras: A.aco(`M152 170L${F.n(s.ankle[0])} ${F.n(s.ankle[1])}`, 2), frente: A.g(A.T(s.knee, p.shin), A.aco('M35 -5V5', 5)) }) } },

/* ================= SUBSTITUTOS (banco reto e maquina de abdominal) ================= */
{ id:'ex-supino-reto-halteres', title:'Supino reto com halteres', names:['Supino reto com halteres'],
  face:[0,-1],
  eq: ln([38,132],[130,132]) + ln([54,132],[54,182]) + ln([118,132],[118,182]) + CHAO,
  ini:{hip:[110,120], torso:180, head:180, femur:35, shin:117, arm:112, fore:-76},
  fim:{hip:[110,120], torso:180, head:180, femur:35, shin:117, arm:-80, fore:-85},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[26,112],[16,84],[34,58]] },

{ id:'ex-abdominal-maquina', title:'Abdominal máquina', names:['Abdominal máquina'],
  face:-1,
  eq: ln([72,142],[128,142]) + ln([134,50],[134,178]) + circ([134,124],5) + CHAO,
  ini:{hip:[104,130], torso:-95, head:-98, femur:180, shin:95, arm:150, fore:20},
  fim:{hip:[104,130], torso:-128, head:-132, femur:180, shin:95, arm:150, fore:20},
  iniEq: s => pad([89,96],5) + ln([134,124],[92,99]),
  fimEq: s => pad([73,110],-38) + ln([134,124],[77,113]),
  seta:[[66,52],[44,66],[44,96]] },

/* ================= MAIS USADOS (so na biblioteca, fora dos programas) ================= */
{ id:'ex-agacho-livre', title:'Agachamento livre com barra', names:['Agachamento livre com barra'],
  eq: CHAO,
  ini:{hip:[96,93], torso:-88, head:-90, femur:86, shin:92, arm:110, fore:-62},
  fim:{hip:[73,137], torso:-55, head:-72, femur:0, shin:110, arm:122, fore:-50},
  iniEq: s => bar(s.shoulder,0,30), fimEq: s => bar(s.shoulder,0,30),
  seta:[[168,64],[184,94],[168,124]],
  anim:{ mus:{forte:['quadriceps','gluteo'], leve:['isquios','lombar']}, pe:[96,174], fundo: A.chao,
    eq: s => { const b = F.add(s.shoulder, [-5,-5]); return { atras: A.em(F.add(b,[8,-5]), A.disco(17)) + A.em(b, A.disco(17)), frente: A.em(b, '<circle class="eixo" r="3.4"/>') }; } } },

{ id:'ex-agacho-goblet', title:'Agachamento goblet com halter', names:['Agachamento goblet com halter'],
  eq: CHAO,
  ini:{hip:[96,93], torso:-88, head:-90, femur:86, shin:92, arm:100, fore:-30},
  fim:{hip:[75,136], torso:-66, head:-78, femur:0, shin:110, arm:100, fore:-30},
  iniEq: s => db(s.hand,90), fimEq: s => db(s.hand,90),
  seta:[[168,64],[184,94],[168,124]],
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[96,174], maoEm: s => F.add(s.shoulder, [17,10]), ladoMao:1,
    fundo: A.chao, eq: s => ({ meio: A.g(`translate(${F.n(s.hand[0]+3)} ${F.n(s.hand[1]+3)})rotate(90)`, A.halter) }) } },

{ id:'ex-terra', title:'Levantamento terra', names:['Levantamento terra'],
  eq: CHAO,
  ini:{hip:[68,134], torso:-25, head:-32, femur:4, shin:104, arm:93, fore:93},
  fim:{hip:[96,93], torso:-88, head:-90, femur:86, shin:92, arm:84, fore:80},
  iniEq: s => bar(s.hand,0,30), fimEq: s => bar(s.hand,0,30),
  seta:[[160,140],[176,112],[160,84]],
  anim:{ mus:{forte:['isquios','gluteo'], leve:['lombar','quadriceps']}, pe:[96,174], fundo: A.chao,
    eq: s => ({ atras: A.em(F.add(s.hand,[9,-5]), A.disco(15)), meio: A.em(s.hand, A.disco(15)), frente: A.em(s.hand, '<circle class="eixo" r="2.6"/>') }) } },

{ id:'ex-supino-reto-barra', title:'Supino reto com barra', names:['Supino reto com barra'],
  face:[0,-1],
  eq: ln([38,138],[130,138]) + ln([54,138],[54,182]) + ln([118,138],[118,182]) + CHAO,
  ini:{hip:[110,126], torso:180, head:180, femur:8, shin:98, arm:13, fore:-115},
  fim:{hip:[110,126], torso:180, head:180, femur:8, shin:98, arm:-74, fore:-104},
  iniEq: s => bar(s.hand,0,24), fimEq: s => bar(s.hand,0,24),
  seta:[[116,104],[128,82],[112,62]],
  anim:{ mus:{forte:['peito'], leve:['triceps','deltoide']}, pe:[146,175], mao:true,
    fundo: A.chao + A.aco('M34 184V72M24 184H50M52 146V184M108 146V184M44 184H116', 5) + A.aco('M34 82H42V76', 4) + A.estofado(28,138,96,8),
    eq: s => ({ atras: A.em(F.add(s.hand,[8,-5]), A.disco(13)), meio: A.em(s.hand, A.disco(13)), frente: A.em(s.hand, '<circle class="eixo" r="2.6"/>') }) } },

{ id:'ex-flexao', title:'Flexão de braço', names:['Flexão de braço'],
  face:[0,1], eq: CHAO,
  ini:{hip:[107.3,141], torso:-18, head:-14, femur:160, shin:163, foot:78, arm:80, fore:95},
  fim:{hip:[111,160], torso:-2, head:2, femur:175, shin:178, foot:78, arm:164, fore:30},
  seta:[[176,96],[190,116],[180,138]],
  anim:{ mus:{forte:['peito'], leve:['triceps']}, pe:[30,165], maoEm: () => [152,179], ladoMao:1, fundo: A.chao, eq: () => ({}) } },

{ id:'ex-barra-fixa', title:'Barra fixa', names:['Barra fixa'],
  eq: ln([60,30],[160,30]) + ln([160,30],[160,182]) + CHAO,
  ini:{hip:[104,126], torso:-90, head:-88, femur:66, shin:176, foot:140, arm:-60, fore:-102},
  fim:{hip:[96.6,81.8], torso:-96, head:-92, femur:66, shin:176, foot:140, arm:45, fore:-88},
  seta:[[62,122],[46,96],[62,68]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost']}, maoEm: () => [112,33], ladoMao:1,
    fundo: A.chao + A.aco('M112 30H164V184M142 184H182', 5) + A.aco('M164 52L140 30', 4), eq: () => ({ frente: A.em([112,31], A.disco(4)) }) } },

{ id:'ex-remada-curvada', title:'Remada curvada com barra', names:['Remada curvada com barra'],
  eq: CHAO,
  ini:{hip:[78,98], torso:-22, head:-28, femur:62, shin:94, arm:92, fore:88},
  fim:{hip:[78,98], torso:-22, head:-28, femur:62, shin:94, arm:175, fore:67},
  iniEq: s => bar(s.hand,0,26), fimEq: s => bar(s.hand,0,26),
  seta:[[156,136],[166,114],[150,96]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost','lombar']}, pe:[96,174], mao:true, fundo: A.chao,
    eq: s => ({ atras: A.em(F.add(s.hand,[9,-5]), A.disco(15)), meio: A.em(s.hand, A.disco(15)), frente: A.em(s.hand, '<circle class="eixo" r="2.6"/>') }) } },

{ id:'ex-remada-unilateral', title:'Remada unilateral com halter (serrote)', names:['Remada unilateral com halter (serrote)'],
  eq: ln([30,146],[156,146]) + ln([44,146],[44,182]) + ln([142,146],[142,182]) + CHAO,
  ini:{hip:[78,95], torso:-10, head:-18, femur:80, shin:96, femur2:84, shin2:180, foot2:170, drop2:0, arm:92, fore:88, arm2:94, fore2:80},
  fim:{hip:[78,95], torso:-10, head:-18, femur:80, shin:96, femur2:84, shin2:180, foot2:170, drop2:0, arm:175, fore:67, arm2:94, fore2:80},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[156,128],[170,104],[150,86]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost']}, pe:[82,174], pesolto2:80, mao:true,
    fundo: A.chao + A.aco('M46 150V184M140 150V184M34 184H152', 5) + A.estofado(28,142,130,8),
    eq: s => ({ frente: A.em(s.hand, A.halter) }) } },

{ id:'ex-pulldown', title:'Pulldown com braços estendidos', names:['Pulldown com braços estendidos'],
  eq: ln([172,14],[172,182]) + circ([164,18],7) + CHAO,
  ini:{hip:[84,96], torso:-66, head:-72, femur:80, shin:94, arm:-24, fore:-32},
  fim:{hip:[84,96], torso:-70, head:-74, femur:80, shin:94, arm:84, fore:72},
  iniEq: s => cable([s.hand,[164,18]]), fimEq: s => cable([s.hand,[164,18]]),
  seta:[[160,62],[166,92],[146,116]],
  anim:{ mus:{forte:['costas'], leve:['triceps','deltoidepost']}, pe:[92,174],
    fundo: A.chao + A.aco('M174 12V184M150 184H184M174 18H164', 5),
    eq: s => ({ atras: A.aco(`M164 18L${F.n(s.hand[0])} ${F.n(s.hand[1])}`, 2) + A.em([164,18], A.disco(7)), meio: A.em(s.hand, A.aco('M-9 5L9 -5', 5)) }) } },

{ id:'ex-desenvolvimento-halteres', title:'Desenvolvimento com halteres', names:['Desenvolvimento com halteres'],
  eq: ln([48,138],[100,138]) + ln([54,136],[50,84]) + ln([74,138],[74,182]) + CHAO,
  ini:{hip:[70,126], torso:-86, head:-90, femur:0, shin:88, arm:60, fore:-80},
  fim:{hip:[70,126], torso:-86, head:-90, femur:0, shin:88, arm:-78, fore:-90},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,0),
  seta:[[118,84],[134,58],[118,34]],
  anim:{ mus:{forte:['deltoide'], leve:['triceps']}, pe:[114,174], mao:true,
    fundo: A.chao + A.aco('M72 144V184M50 184H98', 5) + A.estofado(50,137,44,7) + A.g(A.T([70,126],-86), A.estofado(-4,-20,48,7)),
    eq: s => ({ atras: A.em(F.add(s.hand,[6,-3]), A.halter), frente: A.em(s.hand, A.halter) }) } },

{ id:'ex-elev-frontal', title:'Elevação frontal com halteres', names:['Elevação frontal com halteres'],
  eq: CHAO,
  ini:{hip:[88,93], torso:-88, head:-90, femur:86, shin:92, arm:84, fore:80},
  fim:{hip:[88,93], torso:-88, head:-90, femur:86, shin:92, arm:2, fore:-2},
  iniEq: s => db(s.hand,0), fimEq: s => db(s.hand,90),
  seta:[[140,116],[164,96],[164,70]],
  anim:{ mus:{forte:['deltoide'], leve:[]}, pe:[88,174], fundo: A.chao,
    eq: (s, p) => ({ atras: A.g(A.T(F.add(s.hand,[5,-3]), p.fore + 90), A.halter), frente: A.g(A.T(s.hand, p.fore + 90), A.halter) }) } },

{ id:'ex-rosca-polia', title:'Rosca na polia baixa', names:['Rosca na polia baixa'],
  eq: ln([174,120],[174,182]) + circ([164,170],7) + CHAO,
  ini:{hip:[88,93], torso:-88, head:-90, femur:86, shin:92, arm:92, fore:70},
  fim:{hip:[88,93], torso:-88, head:-90, femur:86, shin:92, arm:86, fore:-52},
  iniEq: s => cable([s.hand,[164,170]]), fimEq: s => cable([s.hand,[164,170]]),
  seta:[[134,112],[150,90],[136,64]],
  anim:{ mus:{forte:['biceps'], leve:['flexores']}, pe:[88,174],
    fundo: A.chao + A.aco('M174 14V184M150 184H184M174 170H164', 5),
    eq: s => ({ atras: A.aco(`M164 170L${F.n(s.hand[0])} ${F.n(s.hand[1])}`, 2) + A.em([164,170], A.disco(7)), meio: A.em(s.hand, A.aco('M-9 5L9 -5', 5)) }) } },

{ id:'ex-triceps-banco', title:'Tríceps no banco', names:['Tríceps no banco'],
  eq: ln([10,132],[58,132]) + ln([18,132],[18,182]) + ln([50,132],[50,182]) + CHAO,
  ini:{hip:[64,118], torso:-93, head:-90, femur:36, shin:50, foot:-15, arm:98, fore:104},
  fim:{hip:[66,146], torso:-93, head:-90, femur:-15, shin:65, foot:-15, arm:173, fore:52},
  seta:[[112,82],[124,102],[112,124]],
  anim:{ mus:{forte:['triceps'], leve:['peito','deltoide']}, pe:[124,173], maoEm: () => [52,126], ladoMao:1,
    fundo: A.chao + A.aco('M18 138V184M48 138V184', 5) + A.estofado(8,131,50,9), eq: () => ({}) } },

{ id:'ex-prancha', title:'Prancha', names:['Prancha'],
  face:[0,1], eq: CHAO,
  ini:{hip:[108,167], torso:-24.7, head:-20, femur:178, shin:181, foot:78, arm:90, fore:2},
  fim:{hip:[105.5,155.5], torso:-9, head:-4, femur:170, shin:173, foot:78, arm:90, fore:2},
  seta:[[92,142],[104,122],[118,138]],
  anim:{ mus:{forte:['abdomen'], leve:['deltoide','quadriceps']}, pe:[27,165.5], fundo: A.chao, eq: () => ({}) } },

{ id:'ex-abdominal-supra', title:'Abdominal supra no solo', names:['Abdominal supra no solo'],
  face:[0,-1], eq: CHAO,
  ini:{hip:[108,168], torso:180, head:184, femur:-51, shin:81, arm:245, fore:118},
  fim:{hip:[108,168], torso:203, head:214, femur:-51, shin:81, arm:275, fore:150},
  seta:[[34,132],[42,110],[66,108]],
  anim:{ mus:{forte:['abdomen'], leve:[]}, pe:[142,174], maoEm: s => F.add(s.headC, F.mul(F.dir(s.headA + 90), -1)), ladoMao:1,
    fundo: A.chao + A.estofado(24,180,140,5), eq: () => ({}) } },

{ id:'ex-elev-pernas', title:'Elevação de pernas no solo', names:['Elevação de pernas no solo'],
  face:[0,-1], eq: CHAO,
  ini:{hip:[96,168], torso:180, head:184, femur:-5, shin:-3, foot:-70, arm:8, fore:2},
  fim:{hip:[96,168], torso:180, head:184, femur:-82, shin:-76, foot:-143, arm:8, fore:2},
  seta:[[174,146],[170,108],[136,88]],
  anim:{ mus:{forte:['abdomen'], leve:['quadriceps']}, pesolto:20, fundo: A.chao + A.estofado(20,180,116,5), eq: () => ({}) } }

];

/* ---------- pecas de equipamento reutilizadas ---------- */
function pad(p, a) {            // rolo / almofada perpendicular ao segmento
  return `<g transform="translate(${F.n(p[0])} ${F.n(p[1])}) rotate(${F.n(a)})"><rect x="-6" y="-15" width="12" height="30" rx="5"/></g>`;
}
function padArm(p) { return `<g transform="translate(${F.n(p[0])} ${F.n(p[1])})"><rect x="-8" y="-12" width="16" height="24" rx="5"/></g>`; }
function plate(p, a) {          // plataforma de pe do leg press
  return `<g transform="translate(${F.n(p[0])} ${F.n(p[1])}) rotate(${F.n(a)})"><rect x="-5" y="-19" width="10" height="38" rx="3"/></g>`;
}
function grip(p) { return `<g transform="translate(${F.n(p[0])} ${F.n(p[1])})"><rect x="-4" y="-11" width="8" height="22" rx="4"/></g>`; }
function triHandle(p) {         // pegada triangulo / neutra
  return `<path d="M${F.n(p[0]-2)} ${F.n(p[1]-11)}L${F.n(p[0]+12)} ${F.n(p[1])}L${F.n(p[0]-2)} ${F.n(p[1]+11)}Z"/>`;
}
function rope(p, anchor) {      // corda: duas pontas
  return cable([[p[0], p[1] - 8], anchor])
    + `<path d="M${F.n(p[0]-10)} ${F.n(p[1]+9)}L${F.n(p[0])} ${F.n(p[1]-8)}L${F.n(p[0]+10)} ${F.n(p[1]+9)}"/>`;
}
function wheel(p) { return circ(p, 13) + circ(p, 3); }

/* os demais movimentos ficam em movimentos.js */
const MOV = require('./movimentos.js');
EX.forEach(e => { if (MOV[e.id]) e.anim = MOV[e.id]; });
/* mesma polia da puxada frontal, com o triangulo no lugar da barra */
const frontal = EX.find(e => e.id === 'ex-puxada-frontal').anim;
EX.find(e => e.id === 'ex-puxada-neutra').anim = Object.assign({}, frontal, { eq: s => {
  const q = frontal.eq(s);
  return Object.assign({}, q, { meio: A.aco(`M96 29L${F.n(s.hand[0])} ${F.n(s.hand[1]-10)}`, 2) + A.em(s.hand, A.aco('M0 -10L-8 3H8Z', 4)) });
} });

/* aparelhos que so estao na biblioteca */
const TODOS = EX.concat(require('./aparelhos.js')(require('./anima.js').pose));
/* os que ficam melhores de frente ou de costas */
const FRENTE = require('./frontais.js');
TODOS.forEach(e => { if (FRENTE[e.id]) e.anim = FRENTE[e.id]; });
module.exports = TODOS;
