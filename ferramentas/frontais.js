'use strict';
/* Exercicios em que o lado esconde o que importa: um braco cobre o outro e os dois
   cobrem o musculo. Aqui sao vistos de frente (empurrar) ou de costas (puxar), com
   os bracos resolvidos em 3D: opcoes "mao", "polo", "cam" e "rec" em anima.js.
   Vale por cima do que estiver em exercicios.js, movimentos.js ou aparelhos.js.  */
const F = require('./figura.js');
const A = require('./corpo.js');
const { n } = F;
const liga = (a, b, w) => A.aco(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, w || 5);
const dois = f => f(1) + f(-1);
const mao = (s, l) => l > 0 ? s.hand : s.hand2;
const MAO = '<circle class="cont" r="4.5"/><circle class="pele" r="4.5"/>';
const maos = s => dois(l => A.em(mao(s, l), MAO));
const halteres = s => dois(l => A.em(mao(s, l), A.halter + MAO));
/* barra atravessada na frente de quem olha, com as anilhas de perfil */
const barra = (s, z) => A.em([100, s.hand[1]], A.g(`scale(${z.toFixed(2)})`, A.aco('M-74 0H74', 4) + dois(l => `<rect class="disco" x="${l > 0 ? 56 : -63}" y="-17" width="7" height="34" rx="2"/><rect class="disco" x="${l > 0 ? 64 : -69}" y="-12" width="5" height="24" rx="2"/>`))) + maos(s);
const par = (base, ini, fim) => ({ ini: Object.assign({}, base, ini), fim: Object.assign({}, base, fim) });
const PEITO = { forte:['fpeito'], leve:['deltoide','triceps'] }, OMBRO = { forte:['deltoide'], leve:['triceps'] }, COSTAS = { forte:['fcostas'], leve:['biceps','deltoide'] };

/* ---- bancos ---- */
const INC = { hip:[100,126], cam:12, rec:50, kh:0.92, coxa:52, k:0.5, perna:92, ks:0.88 };
const bancoInc = A.chao + A.aco('M100 120V184M74 184H126', 5) + A.estofado(78,54,44,76) + A.estofado(76,128,48,9);
/* supino reto: visto de cima, senao parece inclinado. O peso cresce ao chegar perto de quem olha (z) */
const RETO = { hip:[100,118], cam:72, rec:90, kh:0.95, coxa:62, k:0.8, perna:84, ks:0.55 };
const bancoReto = A.aco('M78 40H122M78 128H122', 7) + '<rect class="estof" x="81" y="26" width="38" height="112" rx="5"/>';
const perto = (z, x) => A.g(`scale(${z.toFixed(2)})`, x);
const SENTA = { hip:[100,122], coxa:58, k:0.46, perna:92, ks:0.92 };
const cadeira = A.chao + A.aco('M100 60V184M76 184H124', 5) + A.estofado(79,70,42,58) + A.estofado(74,125,52,9);
const COXAS = { hip:[100,128], coxa:62, k:0.42, perna:92, ks:0.84 };
const portal = A.chao + A.aco('M52 184V12H148V184M40 184H64M136 184H160', 5);
const banquinho = A.aco('M100 138V184M80 184H120', 5) + A.estofado(76,131,48,8);

const puxada = (ini, fim, eq, base) => Object.assign({ frente:true, costas:true, mus:COSTAS, fundo: portal + banquinho, eq }, par(base || COXAS, ini, fim));

module.exports = {
'ex-supino-inc-halteres': Object.assign({ frente:true, mus:PEITO, fundo: bancoInc, eq: s => ({ frente: halteres(s) }) },
  par(INC, { mao:[25,-8,8], polo:[.8,.7,.1] }, { mao:[4,-52,6], polo:[1,.2,0] })),
'ex-supino-reto-halteres': Object.assign({ frente:true, mus:PEITO, fundo: bancoReto, eq: (s, p) => ({ frente: dois(l => A.em(mao(s, l), perto(p.z, A.halter + MAO))) }) },
  par(RETO, { mao:[25,-8,8], polo:[.8,.7,.3], z:1 }, { mao:[7,-51,6], polo:[1,.2,.1], z:1.3 })),
'ex-supino-reto-barra': Object.assign({ frente:true, mus:PEITO, fundo: A.aco('M52 62V36H148V62', 6) + bancoReto, eq: (s, p) => ({ frente: barra(s, p.z) }) },
  par(RETO, { mao:[23,-10,14], polo:[.8,.7,.3], z:1 }, { mao:[17,-50,2], polo:[1,.2,.1], z:1.18 })),
'ex-desenvolvimento-halteres': Object.assign({ frente:true, mus:OMBRO, fundo: cadeira, eq: s => ({ frente: halteres(s) }) },
  par(SENTA, { mao:[24,-10,4], polo:[.7,.8,0] }, { mao:[4,-52,2], polo:[1,.1,0] })),
'ex-desenvolvimento-maquina': Object.assign({ frente:true, mus:OMBRO, fundo: A.aco('M44 184V120M156 184V120M34 184H54M146 184H166', 5) + cadeira,
  eq: s => ({ atras: dois(l => { const m = mao(s, l), q = [m[0] + l*13, m[1]]; return liga([100 + l*56, 122], q, 6) + liga(q, m) + A.em([100 + l*56, 122], A.disco(6)); }), frente: dois(l => A.em(mao(s, l), A.aco('M-8 0H12', 5) + MAO)) }) },
  par(SENTA, { mao:[21,-8,8], polo:[.7,.8,0] }, { mao:[13,-50,2], polo:[1,.1,0] })),

'ex-puxada-frontal': puxada({ mao:[25,-45,0], polo:[1,.3,0] }, { mao:[25,-6,-10], polo:[.3,1,.2] },
  s => ({ atras: liga([100,18], [100, s.hand[1]], 2) + A.em([100,16], A.disco(6)) + A.em([100, s.hand[1]], A.aco('M-60 9L-50 0H50L60 9', 5)) + maos(s) })),
'ex-puxada-neutra': puxada({ mao:[-9,-50,0], polo:[1,.3,0] }, { mao:[-6,-3,-14], polo:[.8,1,.3] },
  s => ({ atras: liga([100,18], [100, s.hand[1] - 11], 2) + A.em([100,16], A.disco(6)) + A.em([100, s.hand[1]], A.aco('M0 -11L-8 0V7M0 -11L8 0V7', 4)) + maos(s) })),
'ex-puxada-articulada': puxada({ mao:[21,-46,0], polo:[1,.3,0] }, { mao:[17,-3,-8], polo:[.4,1,.2] },
  s => ({ atras: dois(l => { const m = mao(s, l), q = [m[0] + l*10, m[1]]; return liga([100 + l*22, 14], q, 6) + liga(q, m) + A.em([100 + l*22, 14], A.disco(7)) + A.em(q, A.disco(4)); }) + maos(s) })),
'ex-barra-fixa': Object.assign({ frente:true, costas:true, mus:COSTAS, fundo: A.chao + A.aco('M34 184V30H166V184M24 184H44M156 184H176', 5), eq: s => ({ atras: maos(s) }) },
  par({ coxa:86, k:0.78, perna:90, ks:0.32 }, { hip:[100,117], mao:[17,-46,0], polo:[1,.3,0] }, { hip:[100,87], mao:[17,-16,-6], polo:[.4,1,.2] }))
};
