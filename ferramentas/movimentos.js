'use strict';
/* Movimento dos desenhos que nao tem "anim" em exercicios.js. As opcoes sao as
   de anima.js; exercicios parecidos dividem as funcoes daqui de cima.
   Com frente:true o corpo e o de frente (corpo.js, corpoFrente): os angulos sao
   do lado direito da tela e o esquerdo espelha; arm2/fore2 soltam o outro braco.
   kb, kf e k encurtam braco, antebraco e coxa que apontam para quem olha.     */
const F = require('./figura.js');
const A = require('./corpo.js');
const { n, add } = F;
const PE = [84, 174];
const cabo = (a, b) => A.aco(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, 2);
const haste = (a, b) => A.aco(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, 5);
const eixo = p => A.em(p, '<circle class="eixo" r="2.6"/>');
const discos = (h, r) => ({ atras: A.em(add(h, [9, -5]), A.disco(r)), meio: A.em(h, A.disco(r)), frente: eixo(h) });
const halteres = h => ({ atras: A.em(add(h, [6, -3]), A.halter), frente: A.em(h, A.halter) });
const pega = '<path class="aco" d="M0 -8V8" stroke-width="5"/>';
/* ponto no arco da alavanca de um aparelho */
const arco = (pivo, r) => (s, p) => add(pivo, F.mul(F.dir(p.lev), r));

/* ---- bancos ---- */
const INC = { hip:[98,132], torso:-135, head:-128 };
const bancoInc = A.chao + A.aco('M76 118V184M112 150V184M60 184H128', 5) + A.g(A.T(INC.hip, -135), A.estofado(-2,-20,64,7)) + A.estofado(88,144,42,7);
const bancoReto = A.chao + A.aco('M48 146V184M108 146V184M38 184H118', 5) + A.estofado(28,138,96,8);
const assento = (hip, torso) => A.chao + A.aco(`M${hip[0]+2} ${hip[1]+18}V184M${hip[0]-20} 184H${hip[0]+28}`, 5)
  + A.estofado(hip[0]-20, hip[1]+11, 44, 7) + A.g(A.T(hip, torso), A.estofado(-4,-20,52,7));

/* maquina de empurrar: a pega anda no arco de uma alavanca */
const empurra = (hip, torso, pivo, r, l0, l1, mus, coluna) => ({ mus, pe:[hip[0]+44,174], maoEm: arco(pivo, r), ladoMao:1,
  ini:{hip, torso, head:-90, lev:l0}, fim:{hip, torso, head:-90, lev:l1},
  fundo: A.aco(coluna, 5) + assento(hip, torso),
  eq: s => ({ atras: haste(pivo, s.hand) + A.em(pivo, A.disco(6)), meio: A.em(s.hand, pega) }) });

/* triceps em pe na polia alta */
const tricepsPolia = (alca, extra) => ({ mus:{forte:['triceps'], leve:[]}, pe:PE,
  ini:Object.assign({hip:[84,93], torso:-84, head:-88, femur:86, shin:92, arm:86, fore:-46}, extra),
  fim:Object.assign({hip:[84,93], torso:-84, head:-88, femur:86, shin:92, arm:84, fore:72}, extra),
  fundo: A.chao + A.aco('M166 14V184M142 184H184M166 16H124', 5),
  eq: s => ({ atras: cabo([124,20], s.hand) + A.em([124,18], A.disco(7)), meio: A.em(s.hand, alca) }) });

/* sentado, visto de frente */
const SENTA = { hip:[100,119], coxa:58, k:0.46, perna:92 };
const cadeira = A.chao + A.aco('M100 40V184M76 184H124', 5) + A.estofado(83,62,34,62);
const ASSENTO = A.estofado(74,122,52,9);
const dois = f => f(1) + f(-1);
/* desenha algo preso a cada braco (lado -1 = espelhado) */
const nosBracos = (p, x) => { const o = [p.hip[0] + 15.5, p.hip[1] - 41]; return A.g(A.T(o, p.arm), x) + A.g(`translate(${2*p.hip[0]} 0)scale(-1 1)`, A.g(A.T(o, p.arm), x)); };
const MAO = '<circle class="cont" r="4.5"/><circle class="pele" r="4.5"/>';

module.exports = {
/* ---- peito ---- */
'ex-supino-inc-halteres': { mus:{forte:['peito'], leve:['deltoide','triceps']}, pe:[140,174], mao:true,
  ini:Object.assign({}, INC, {arm:32, fore:-87}), fim:Object.assign({}, INC, {arm:-66, fore:-108}), fundo: bancoInc, eq: s => halteres(s.hand) },
'ex-supino-reto-halteres': { mus:{forte:['peito'], leve:['triceps','deltoide']}, pe:[146,175], mao:true,
  ini:{hip:[110,126], femur:8, shin:98, arm:13, fore:-115}, fim:{hip:[110,126], femur:8, shin:98, arm:-74, fore:-104}, fundo: bancoReto, eq: s => halteres(s.hand) },
'ex-supino-maquina': empurra([66,126], -86, [104,16], 76, 104, 78, {forte:['peito'], leve:['triceps','deltoide']}, 'M30 184V16H104M18 184H46'),
'ex-supino-inc-maquina': empurra([74,126], -104, [22,84], 72, 4, -40, {forte:['peito'], leve:['deltoide','triceps']}, 'M22 184V70M10 184H44'),
'ex-peck-deck': { frente:true, mus:{forte:['fpeito'], leve:[]},
  ini:Object.assign({}, SENTA, {arm:6, kb:1, fore:-2, kf:1}), fim:Object.assign({}, SENTA, {arm:6, kb:0.3, fore:-2, kf:-0.72}),
  fundo: cadeira + ASSENTO, eq: s => ({ atras: A.aco('M72 38H128', 5) + haste([128,38], s.hand) + haste([72,38], s.hand2), frente: dois(l => A.em(l > 0 ? s.hand : s.hand2, pega + MAO)) }) },
'ex-mergulho': { mus:{forte:['peito'], leve:['triceps','deltoide']}, maoEm: () => [104,104], ladoMao:1,
  ini:{hip:[98,96], torso:-85, head:-84, femur:50, shin:165, foot:130}, fim:{hip:[98,126], torso:-72, head:-74, femur:50, shin:165, foot:130},
  fundo: A.chao + A.aco('M60 105H156M72 105V184M146 105V184M56 184H162', 5), eq: () => ({ meio: A.aco('M54 109H150M66 109V184M140 109V184', 5) }) },

/* ---- ombros ---- */
'ex-desenvolvimento-maquina': empurra([70,126], -88, [16,64], 76, 8, -26, {forte:['deltoide'], leve:['triceps']}, 'M16 184V52M6 184H40'),
'ex-elev-lateral': { frente:true, mus:{forte:['deltoide'], leve:[]},
  ini:{hip:[100,89], coxa:86, perna:90, arm:80, fore:84}, fim:{hip:[100,89], coxa:86, perna:90, arm:3, fore:8},
  fundo: A.chao, eq: s => ({ frente: dois(l => A.em(l > 0 ? s.hand : s.hand2, A.disco(8))) }) },
'ex-elev-lateral-polia': { frente:true, mus:{forte:['deltoide'], leve:[], um:true},
  ini:{hip:[104,89], coxa:86, perna:90, arm:92, fore:112, arm2:52, fore2:132}, fim:{hip:[104,89], coxa:86, perna:90, arm:3, fore:8, arm2:52, fore2:132},
  fundo: A.chao + A.aco('M22 14V184M10 184H50M22 170H32', 5), eq: s => ({ atras: A.em([32,170], A.disco(7)), meio: cabo([32,170], s.hand), frente: A.em(s.hand, pega) }) },
'ex-elev-lateral-maquina': { frente:true, mus:{forte:['deltoide'], leve:[]},
  ini:Object.assign({}, SENTA, {arm:76, fore:84}), fim:Object.assign({}, SENTA, {arm:2, fore:10}),
  fundo: cadeira + ASSENTO, eq: (s, p) => ({ atras: nosBracos(p, A.aco('M0 0L4 -14H18', 4)), frente: nosBracos(p, A.estofado(12,-14,20,7)) + nosBracos(p, '<circle class="eixo" r="2.6"/>') }) },
'ex-crucifixo-inverso': { frente:true, costas:true, mus:{forte:['deltoide'], leve:['fcostas']},
  ini:Object.assign({}, SENTA, {arm:2, kb:0.25, fore:-2, kf:0.2}), fim:Object.assign({}, SENTA, {arm:2, kb:1, fore:-2, kf:1}),
  fundo: cadeira, eq: s => ({ atras: A.aco('M72 38H128', 5) + haste([128,38], s.hand) + haste([72,38], s.hand2), meio: ASSENTO, bracos: dois(l => A.em(l > 0 ? s.hand : s.hand2, pega + MAO)) }) },
'ex-face-pull': { mus:{forte:['deltoidepost'], leve:['costas','biceps']}, pe:[70,174], mao:true,
  ini:{hip:[70,93], torso:-90, head:-88, femur:86, shin:92, arm:-3, fore:-8}, fim:{hip:[70,93], torso:-94, head:-92, femur:86, shin:92, arm:-20, fore:175},
  fundo: A.chao + A.aco('M176 14V184M150 184H184M176 42H164', 5),
  eq: s => ({ atras: cabo([164,42], s.hand) + A.em([164,42], A.disco(7)), frente: A.em(s.hand, A.aco('M3 -8L8 0L3 8', 4)) }) },

/* ---- costas ---- */
'ex-remada-baixa': { mus:{forte:['costas'], leve:['biceps','deltoidepost']}, pe:[130,150], mao:true,
  ini:{hip:[60,134], torso:-78, head:-80, femur:-10, shin:40, foot:-72, arm:15, fore:12}, fim:{hip:[60,134], torso:-94, head:-92, femur:-10, shin:40, foot:-72, arm:118, fore:5},
  fundo: A.chao + A.aco('M44 152V184M84 152V184M34 184H176M170 184V96M142 130L148 176', 5) + A.estofado(30,145,66,7),
  eq: s => ({ atras: cabo([168,110], s.hand) + A.em([168,110], A.disco(7)), meio: A.em(s.hand, A.aco('M10 0L0 -7V7Z', 4)) }) },
'ex-remada-apoiada': { mus:{forte:['costas'], leve:['biceps','deltoidepost']}, pe:[80,174], mao:true,
  ini:{hip:[82,94], torso:-48, head:-46, femur:84, shin:93, arm:88, fore:86}, fim:{hip:[82,94], torso:-48, head:-46, femur:84, shin:93, arm:162, fore:60},
  fundo: A.chao + A.aco('M122 88L150 184M60 184H166', 5) + A.g(A.T([82,94], -48), A.estofado(12,13,34,7)), eq: s => discos(s.hand, 12) },

/* ---- biceps ---- */
'ex-rosca-martelo': { mus:{forte:['biceps'], leve:['flexores']}, fundo: A.chao,
  eq: (s, p) => ({ atras: A.g(A.T(add(s.hand, [5,-3]), p.fore), A.halter), frente: A.g(A.T(s.hand, p.fore + 90), A.halter) }) },
'ex-rosca-scott': { mus:{forte:['biceps'], leve:['flexores']}, pe:[104,174],
  ini:{hip:[56,126], torso:-70, head:-80, femur:4, shin:84, arm:42, fore:36}, fim:{hip:[56,126], torso:-70, head:-80, femur:4, shin:84, arm:42, fore:-78},
  fundo: A.chao + A.aco('M58 144V184M36 184H132M112 118V184', 5) + A.estofado(34,137,44,7) + A.g(A.T([71,84.7], 42), A.estofado(6,8,44,8)), eq: s => discos(s.hand, 11) },
'ex-rosca-inclinada': { mus:{forte:['biceps'], leve:['flexores']}, pe:[140,174],
  ini:Object.assign({}, INC, {arm:94, fore:88}), fim:Object.assign({}, INC, {arm:90, fore:-52}), fundo: bancoInc,
  eq: (s, p) => ({ atras: A.em(add(s.hand, [6,-3]), A.halter), frente: A.em(s.hand, A.halter) }) },

/* ---- triceps ---- */
'ex-triceps-polia': tricepsPolia(A.aco('M-10 5L10 -5', 5)),
'ex-triceps-corda': tricepsPolia(A.aco('M0 -10L-6 7M0 -10L7 6', 4)),
'ex-triceps-unilateral': tricepsPolia(pega, {arm2:94, fore2:86}),
'ex-triceps-testa-alta': { mus:{forte:['triceps'], leve:[]}, pe:[124,174],
  ini:{hip:[82,126], torso:-88, head:-86, femur:4, shin:84, arm:-82, fore:128}, fim:{hip:[82,126], torso:-88, head:-86, femur:4, shin:84, arm:-82, fore:270},
  fundo: A.chao + A.aco('M66 146V184M100 146V184M54 184H112', 5) + A.estofado(50,138,64,8),
  eq: (s, p) => ({ meio: A.g(A.T(s.hand, p.fore), A.g('translate(6 0)', A.halter)) }) },
'ex-triceps-testa': { mus:{forte:['triceps'], leve:[]}, pe:[146,175],
  ini:{hip:[110,126], femur:8, shin:98, foot:0, arm:-96, fore:170}, fim:{hip:[110,126], femur:8, shin:98, foot:0, arm:-92, fore:270}, fundo: bancoReto, eq: s => discos(s.hand, 10) },
'ex-triceps-coice': { mus:{forte:['triceps'], leve:['deltoidepost']}, pe:[92,174],
  ini:{hip:[80,97], torso:-24, head:-28, femur:70, shin:96, arm:186, fore:84}, fim:{hip:[80,97], torso:-24, head:-28, femur:70, shin:96, arm:186, fore:184},
  fundo: A.chao + A.aco('M176 14V184M150 184H184M176 128H166', 5),
  eq: s => ({ atras: cabo([166,128], s.hand) + A.em([166,128], A.disco(7)), frente: A.em(s.hand, pega) }) },

/* ---- core ---- */
'ex-ab-wheel': { mus:{forte:['abdomen'], leve:['costas','triceps']}, pe:[25,172], pesolto:80, maoEm: s => [s.shoulder[0] + Math.sqrt(53*53 - (172 - s.shoulder[1])**2), 172], ladoMao:1,   /* braco quase reto */
  ini:{hip:[66,132], torso:-12, head:-6, femur:94, shin:180}, fim:{hip:[94,150], torso:4, head:8, femur:145, shin:181},
  fundo: A.chao, eq: s => ({ atras: A.em(s.hand, A.disco(11)), frente: eixo(s.hand) }) },
'ex-abdominal-polia': { mus:{forte:['abdomen'], leve:[]}, pe:[42,172], pesolto:80, maoEm: s => add(s.headC, [7,2]), ladoMao:1,
  ini:{hip:[86,131], torso:-78, head:-76, femur:94, shin:180}, fim:{hip:[80,133], torso:-16, head:22, femur:94, shin:180},
  fundo: A.chao + A.aco('M176 14V184M150 184H184M176 16H148', 5),
  eq: s => ({ atras: cabo([148,20], s.hand) + A.em([148,18], A.disco(7)), frente: A.em(s.hand, A.aco('M0 -9L-5 6M0 -9L6 5', 4)) }) },
'ex-abdominal-maquina': { mus:{forte:['abdomen'], leve:[]}, pe:[126,174], maoEm: (s, p) => add(s.hip, add(F.mul(F.dir(p.torso), 36), F.mul(F.dir(p.torso + 90), 19))), ladoMao:1,
  ini:{hip:[82,126], torso:-96, head:-92, femur:4, shin:84}, fim:{hip:[82,126], torso:-52, head:-36, femur:4, shin:84},
  fundo: A.chao + A.aco('M84 144V184M56 184H112M54 184V84', 5) + A.estofado(60,137,46,7) + A.estofado(56,78,7,46),
  eq: (s, p) => ({ atras: A.g(A.T(s.hip, p.torso), A.aco('M0 0L14 24L36 22', 5)), meio: A.g(A.T(s.hip, p.torso), A.estofado(28,13,18,9)), frente: eixo(s.hip) }) },

/* ---- quadril ---- */
'ex-abdutora': { frente:true, mus:{forte:['fgluteo'], leve:[]},
  ini:{hip:[100,112], coxa:80, k:0.48, perna:90, arm:60, fore:94}, fim:{hip:[100,112], coxa:32, k:0.66, perna:86, arm:60, fore:94},
  fundo: A.chao + A.aco('M100 40V184M72 184H128', 5) + A.estofado(83,54,34,62) + A.estofado(76,118,48,8),
  eq: s => ({ atras: dois(l => A.aco(`M${100 + l*28} 134V122`, 5)), frente: dois(l => { const k = l > 0 ? s.knee : s.knee2; return A.em([k[0] + l*11, k[1] + 3], A.estofado(-4,-11,8,24)); }) }) }
};
