'use strict';
/* Aparelhos de academia grande que so existem na biblioteca. Aqui cada desenho e
   descrito so pelo movimento ("anim", opcoes em anima.js); as duas poses paradas
   saem dele, a nao ser nos vistos de frente, que trazem ini e fim proprios.    */
const F = require('./figura.js');
const A = require('./corpo.js');
const { n, add, mul, dir } = F;
const linha = (a, b, w) => A.aco(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, w || 5);
const cabo = (a, b) => linha(a, b, 2);
const eixo = p => A.em(p, '<circle class="eixo" r="2.6"/>');
const pega = '<path class="aco" d="M0 -8V8" stroke-width="5"/>';
const polar = (c, a, r) => add(c, mul(dir(a), r));
/* a mao (ou o pe) anda no arco de uma alavanca com angulo p.lev */
const arco = (pivo, r) => (s, p) => polar(pivo, p.lev, r);
const encosto = (hip, torso, l) => A.g(A.T(hip, torso), A.estofado(-4,-20,l || 52,7));
const banco = hip => A.aco(`M${hip[0]+2} ${hip[1]+18}V184M${hip[0]-20} 184H${hip[0]+28}`, 5) + A.estofado(hip[0]-20, hip[1]+11, 44, 7);
const dois = f => f(1) + f(-1);
const SENTA = { hip:[100,112], k:0.48, arm:60, fore:94 };
const PRESS = { hip:[80,142], torso:-150, head:-146, arm:62, fore:10 };

const EX = [
/* ================= PERNAS ================= */
{ id:'ex-pendulo', title:'Agachamento pêndulo', seta:[[160,70],[176,100],[160,132]],
  /* encosto e ombreira presos num braco que gira atras da pessoa */
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[126,168],
    ini:{hip:[104,96], torso:-118, head:-112, femur:40, shin:90, foot:-10, arm:50, fore:-80, lev:9.2},
    fim:{hip:[84.7,135.3], torso:-84, head:-84, femur:-10, shin:100, foot:-10, arm:84, fore:-46, lev:43.2},
    quadril: p => polar([30,84], p.lev, 75),
    fundo: A.chao + A.aco('M30 84L16 184M30 84L56 184', 5) + A.aco('M108 180L156 171M150 173V184', 6),
    eq: (s, p) => { const tr = A.T(s.hip, p.torso), b = add(s.hip, add(mul(dir(p.torso), 14), mul(dir(p.torso + 90), -17))); return {
      atras: linha([30,84], b, 6) + A.em(polar([30,84], F.ang([30,84], b), 24), A.disco(13)) + A.em([30,84], A.disco(6)) + A.g(tr, A.estofado(-10,-20,66,7)),
      frente: A.g(tr, A.aco('M51 2L38 23', 4) + A.estofado(48,-14,7,20)) }; } } },

{ id:'ex-belt-squat', title:'Agachamento com cinto (belt squat)', seta:[[168,70],[182,98],[166,126]],
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[96,161], maoEm: () => [132,80], ladoMao:1,
    ini:{hip:[95,82], torso:-86, head:-88, femur:86, shin:92, arm:60, fore:0, lev:-21}, fim:{hip:[76,122], torso:-64, head:-76, femur:10, shin:110, arm:60, fore:0, lev:9},
    fundo: A.chao + A.aco('M18 140V184M8 184H34M146 184V80H130', 5) + A.estofado(66,170,72,13),
    eq: (s, p) => { const e = polar([18,140], p.lev, 74), h = add(s.hip, [2,8]); return {
      atras: linha([18,140], e, 6) + A.em(polar([18,140], p.lev, 34), A.disco(13)) + A.em([18,140], A.disco(6)),
      meio: linha(h, e, 3) + A.g(A.T(s.hip, p.torso), A.estofado(-3,-14,10,26)) + eixo(e), frente: A.em(s.hand, A.disco(3)) }; } } },

{ id:'ex-leg-press-horizontal', title:'Leg press horizontal', seta:[[128,60],[104,48],[80,56]],
  /* o banco desliza no trilho; a plataforma fica parada */
  anim:{ mus:{forte:['quadriceps'], leve:['gluteo']}, pe:[162,126], maoEm: s => add(s.hip, [6,3]), ladoMao:1,
    ini:{hip:[114,130], torso:-112, head:-104, femur:-50, shin:40, foot:-92, arm:80, fore:40}, fim:{hip:[87,130], torso:-112, head:-104, femur:-12, shin:6, foot:-92, arm:80, fore:40},
    fundo: A.chao + A.aco('M40 160H178V184M50 160V184', 5) + A.aco('M178 160V92', 5) + A.estofado(171,88,7,58) + A.aco('M12 44V182M32 44V182M12 44H32', 2),
    eq: s => { const sobe = (114 - s.hip[0]) * 0.9, y = 128 - sobe; return {
      atras: A.aco('M12 158H32M12 166H32M12 174H32', 6) + A.em([22, y], '<rect class="disco" x="-10" y="0" width="20" height="26" rx="2"/>' + A.aco('M-9 9H9M-9 17H9', 2)) + A.aco(`M22 44V${n(y)}`, 2)
        + A.g(A.T(s.hip, -112), A.estofado(-6,-20,60,7)) + A.em(s.hip, A.aco('M0 18V28', 6) + A.estofado(-18,11,42,7)),
      frente: A.em(s.hand, A.aco('M-6 0H6', 5)) }; } } },

{ id:'ex-adutora', title:'Cadeira adutora', front:true, seta:[[184,130],[158,116],[130,126]],
  eq: F.rct(82,34,36,62,6) + F.rct(74,98,52,11,4) + F.ln([84,109],[84,178]) + F.ln([116,109],[116,178]) + F.ln([22,182],[178,182]),
  ini:{hip:[100,92], torso:-90, head:-90, femur:122, shin:100, arm:152, fore:112, femur2:58, shin2:80, arm2:28, fore2:68},
  fim:{hip:[100,92], torso:-90, head:-90, femur:97, shin:95, arm:152, fore:112, femur2:83, shin2:85, arm2:28, fore2:68},
  anim:{ frente:true, mus:{forte:['fadutor'], leve:[]},
    ini:Object.assign({}, SENTA, {coxa:32, k:0.66, perna:86}), fim:Object.assign({}, SENTA, {coxa:76, k:0.5, perna:90}),
    fundo: A.chao + A.aco('M100 40V184M72 184H128', 5) + A.estofado(83,54,34,62) + A.estofado(76,118,48,8),
    eq: s => ({ atras: dois(l => A.aco(`M${100 + l*28} 134V122`, 5)), frente: dois(l => { const k = l > 0 ? s.knee : s.knee2; return A.em([k[0] - l*9, k[1] + 4], A.estofado(-3.5,-11,7,24)); }) }) } },

{ id:'ex-flexora-pe', title:'Flexora em pé', seta:[[84,178],[48,170],[42,134]],
  anim:{ mus:{forte:['isquios'], leve:['panturrilha']}, pe2:[96,174], pesolto:0, maoEm: () => [136,84], ladoMao:1,
    ini:{hip:[92,95], torso:-72, head:-78, femur:87, shin:96, femur2:86, shin2:90, arm:60, fore:0}, fim:{hip:[92,95], torso:-72, head:-78, femur:87, shin:186, femur2:86, shin2:90, arm:60, fore:0},
    fundo: A.chao + A.aco('M124 184V84H138M124 118H112M100 184H146', 5),
    eq: (s, p) => ({ atras: A.g(A.T(s.knee, p.shin), A.aco('M0 3H34V8', 4)), meio: A.estofado(106,104,8,30), frente: A.g(A.T(s.knee, p.shin), A.g('translate(33 11)', A.rolo)) + A.em(s.hand, A.disco(3)) }) } },

{ id:'ex-panturrilha-leg', title:'Panturrilha no leg press', seta:[[130,54],[152,42],[172,48]],
  /* so o tornozelo trabalha: a plataforma anda o que a ponta do pe empurra */
  anim:{ mus:{forte:['panturrilha'], leve:[]},
    ini:Object.assign({}, PRESS, {femur:-34, shin:-26, foot:-140}), fim:Object.assign({}, PRESS, {femur:-34, shin:-26, foot:-88}),
    fundo: A.chao + A.aco('M96 164L190 110M150 134V184M62 160V184M50 184H160', 5) + A.g(A.T([80,142],-150), A.estofado(-8,-20,64,7)) + A.estofado(72,154,30,7),
    eq: (s, p) => { const ponta = add(mul(dir(p.foot), 13), mul(dir(p.foot + 90), 9)), v = dir(-30), d = ponta[0]*v[0] + ponta[1]*v[1]; return {
      atras: A.g(A.T(s.ankle, -30), A.g(`translate(${n(d)} 0)`, A.aco('M3 -20H16V0', 5) + A.g('translate(17 0)', A.disco(12)) + A.estofado(0,-38,6,33))) }; } } },

/* ================= GLUTEOS ================= */
{ id:'ex-gluteo-maquina', title:'Glúteo máquina (coice)', seta:[[112,186],[62,184],[34,150]],
  /* a alavanca gira na altura do quadril e leva o pe para tras */
  anim:{ mus:{forte:['gluteo'], leve:['isquios']}, pe: (p) => polar([98,90], p.lev, 76), pe2:[106,174], pesolto:0, maoEm: () => [160,84], ladoMao:1,
    ini:{hip:[98,98], torso:-40, head:-46, femur:30, shin:110, femur2:80, shin2:92, arm:60, fore:0, lev:74}, fim:{hip:[98,98], torso:-40, head:-46, femur:100, shin:170, femur2:80, shin2:92, arm:60, fore:0, lev:138},
    fundo: A.chao + A.aco('M136 96V184M110 184H160M136 96L160 84', 5) + A.g(A.T([98,98],-40), A.estofado(14,13,34,7)),
    eq: (s, p) => ({ atras: linha([98,90], polar([98,90], p.lev, 82)) + A.g(A.T(s.ankle, p.shin), A.estofado(9,-17,5,27)) + A.em([98,90], A.disco(7)), frente: A.em(s.hand, A.disco(3)) }) } },

{ id:'ex-hip-thrust-maquina', title:'Elevação pélvica na máquina', seta:[[166,156],[178,132],[166,106]],
  anim:{ mus:{forte:['gluteo'], leve:['isquios','quadriceps']}, pe:[138,170], maoEm: s => add(s.hip, [2,-19]), ladoMao:-1,
    ini:{hip:[87,157], torso:-140.5, head:-128, femur:-40, shin:80, arm:20, fore:60}, fim:{hip:[96,129], torso:-179, head:-160, femur:10, shin:90, arm:20, fore:60},
    fundo: A.chao + A.aco('M29 101V184M54 148V184M14 184H64', 5) + A.estofado(20,140,44,10) + A.estofado(116,179,48,6),
    eq: s => { const b = add(s.hip, [5,-20]), a = F.ang([29,101], b); return {
      atras: linha([29,101], b, 6) + A.em(polar([29,101], a + 180, 14), A.disco(12)) + A.em([29,101], A.disco(5)), meio: A.em(b, A.estofado(-13,-6,26,11)), frente: eixo(b) }; } } },

/* ================= COSTAS ================= */
{ id:'ex-remada-articulada', title:'Remada articulada', seta:[[136,62],[116,50],[94,58]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost']}, pe:[116,174], maoEm: arco([130,168], 76), ladoMao:1,
    ini:{hip:[68,128], torso:-84, head:-88, femur:4, shin:84, arm:20, fore:10, lev:-95}, fim:{hip:[68,128], torso:-88, head:-90, femur:4, shin:84, arm:110, fore:0, lev:-124},
    fundo: A.chao + A.aco('M130 168V184M108 184H160M150 184V96H100', 5) + banco([68,128]) + A.estofado(89,78,8,38),
    eq: (s, p) => ({ atras: linha([130,168], s.hand) + A.em(polar([130,168], p.lev, 36), A.disco(13)) + A.em([130,168], A.disco(6)), frente: A.em(s.hand, pega) }) } },

{ id:'ex-puxada-articulada', title:'Puxada articulada', seta:[[70,36],[56,62],[60,90]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost']}, pe:[116,174], maoEm: arco([160,66], 69), ladoMao:1,
    ini:{hip:[72,132], torso:-82, head:-86, femur:2, shin:86, arm:-70, fore:-80, lev:202}, fim:{hip:[72,132], torso:-86, head:-88, femur:2, shin:86, arm:80, fore:-60, lev:155},
    fundo: A.chao + A.aco('M164 184V66M140 184H184M164 116H104', 5) + banco([72,132]),
    eq: (s, p) => ({ atras: linha([160,66], s.hand) + A.em(polar([160,66], p.lev, 30), A.disco(14)) + A.em([160,66], A.disco(6)), frente: A.em(s.hand, A.aco('M-7 0H7', 5)) + A.em([104,116], A.disco(7)) }) } },

{ id:'ex-remada-cavalinho', title:'Remada cavalinho', seta:[[168,150],[180,124],[166,100]],
  anim:{ mus:{forte:['costas'], leve:['biceps','deltoidepost','lombar']}, pe:[88,174], maoEm: arco([16,174], 109), ladoMao:1,
    ini:{hip:[76,98], torso:-24, head:-30, femur:62, shin:94, arm:92, fore:88, lev:-22}, fim:{hip:[76,98], torso:-24, head:-30, femur:62, shin:94, arm:175, fore:67, lev:-32},
    fundo: A.chao,
    eq: (s, p) => ({ atras: linha([16,174], polar([16,174], p.lev, 140), 5) + A.em(polar([16,174], p.lev, 131), A.disco(13)) + A.em([16,174], A.disco(6)), frente: A.em(s.hand, A.aco('M0 9V-3', 4) + A.disco(3)) }) } },

{ id:'ex-pullover-maquina', title:'Pullover máquina', seta:[[126,34],[162,62],[150,108]],
  /* a alavanca gira na altura do ombro e acompanha o braco */
  anim:{ mus:{forte:['costas'], leve:['peito','triceps']}, pe:[122,174],
    ini:{hip:[76,128], torso:-88, head:-90, femur:4, shin:86, arm:-62, fore:-100}, fim:{hip:[76,128], torso:-88, head:-90, femur:4, shin:86, arm:72, fore:22},
    fundo: A.chao + A.aco('M44 184V84H77M30 184H60', 5) + banco([76,128]) + encosto([76,128], -88),
    eq: (s, p) => ({ atras: A.g(`translate(44 84)rotate(${n(p.arm)})`, A.disco(16) + A.aco('M0 0H11', 4)) + A.em([44,122], A.disco(5)) + cabo([31,86], [39,122]) + cabo([57,86], [49,122]) + A.g(A.T(s.shoulder, p.arm), A.aco('M0 0L10 13H32', 5)) + linha(polar(s.shoulder, p.arm, 32), s.hand, 4), meio: A.g(A.T(s.shoulder, p.arm), A.estofado(14,7,18,7)), frente: A.em(s.hand, A.disco(4)) }) } },

/* ================= PEITO E TRICEPS ================= */
{ id:'ex-crossover', title:'Crossover na polia', front:true, seta:[[176,66],[170,100],[132,112]],
  eq: F.ln([14,14],[14,182]) + F.ln([186,14],[186,182]) + F.ln([14,182],[186,182]),
  ini:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:172, fore:188, femur2:84, shin2:88, arm2:8, fore2:-8},
  fim:{hip:[100,100], torso:-90, head:-90, femur:96, shin:92, arm:112, fore:32, femur2:84, shin2:88, arm2:68, fore2:148},
  iniEq: s => F.cable([s.hand,[14,20]]) + F.cable([s.hand2,[186,20]]), fimEq: s => F.cable([s.hand,[14,20]]) + F.cable([s.hand2,[186,20]]),
  anim:{ frente:true, mus:{forte:['fpeito'], leve:['deltoide']},
    ini:{hip:[100,89], coxa:84, perna:90, arm:8, fore:-10}, fim:{hip:[100,89], coxa:84, perna:90, arm:68, fore:150},
    fundo: A.chao + A.aco('M12 184V14H188V184', 5),
    eq: s => ({ atras: dois(l => A.em([100 + l*82, 20], A.disco(6))), frente: dois(l => { const m = l > 0 ? s.hand : s.hand2; return cabo([100 + l*82, 20], m) + A.em(m, pega); }) }) } },

{ id:'ex-supino-declinado-maquina', title:'Supino declinado máquina', seta:[[104,58],[132,62],[146,84]],
  anim:{ mus:{forte:['peito'], leve:['triceps','deltoide']}, pe:[112,174], maoEm: arco([134,35], 76), ladoMao:1,
    ini:{hip:[68,126], torso:-94, head:-90, femur:4, shin:84, arm:110, fore:0, lev:130}, fim:{hip:[68,126], torso:-94, head:-90, femur:4, shin:84, arm:40, fore:20, lev:108},
    fundo: A.chao + A.aco('M156 184V35H134M134 184H176', 5) + banco([68,126]) + encosto([68,126], -94),
    eq: (s, p) => ({ atras: linha([134,35], s.hand) + A.em(polar([134,35], p.lev, 30), A.disco(13)) + A.em([134,35], A.disco(6)), meio: A.em(s.hand, pega) }) } },

{ id:'ex-mergulho-maquina', title:'Mergulho sentado na máquina', seta:[[116,72],[132,92],[120,116]],
  anim:{ mus:{forte:['triceps'], leve:['peito','deltoide']}, pe:[120,174], maoEm: arco([20,118], 66), ladoMao:1,
    ini:{hip:[74,126], torso:-84, head:-86, femur:4, shin:84, arm:130, fore:20, lev:-13}, fim:{hip:[74,126], torso:-84, head:-86, femur:4, shin:84, arm:100, fore:70, lev:12},
    fundo: A.chao + A.aco('M20 184V118M8 184H36', 5) + banco([74,126]) + encosto([74,126], -84),
    eq: (s, p) => ({ atras: linha([20,118], s.hand) + A.em(polar([20,118], p.lev, 20), A.disco(13)) + A.em([20,118], A.disco(6)), frente: A.em(s.hand, A.aco('M-7 0H7', 5)) }) } }
];

/* as poses paradas saem do proprio movimento */
module.exports = pose => EX.map(e => Object.assign({ names:[e.title] }, e.ini ? {} : { eq:F.ln([22,184],[178,184]), ini:pose(e, 0), fim:pose(e, 1) }, e));
