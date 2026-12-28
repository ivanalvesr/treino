'use strict';
/* Gera o movimento de um exercicio a partir das poses ini e fim.
   Interpola ANGULOS (os ossos nao encolhem no meio do caminho) e emite
   quadros-chave compactos: um molde de SVG com lacunas "~" e, por quadro,
   so os numeros que mudam. O app interpola entre os quadros.

   Campo "anim" em exercicios.js (e o que liga a animacao):
     ini, fim : ajustes sobre as poses paradas, so para a animacao
     pe, pe2  : [x,y] tornozelo fixo (ou [[x,y],[x,y]] de ini a fim) — a perna
                e resolvida pela posicao do pe (ou p => [x,y]); pe2 = perna de tras
     quadril  : p => [x,y] caminho do quadril, quando nao e em linha reta
     ponta    : [x,y] ponta do pe fixa, com o calcanhar girando por "foot";
                com sobe:true o corpo inteiro sobe junto
     pesolto  : angulo do pe em relacao a canela (0 = pe a 90 graus); pesolto2
     maoEm    : (s, p) => [x,y] onde a mao segura; ladoMao -1 troca o cotovelo
     face     : -1 = de brucos
     mao      : true — a mao anda em linha reta e o cotovelo acompanha
     mus      : {forte:[...], leve:[...]} musculos (nomes em ONDE, no corpo.js)
     frente   : true — corpo visto de frente (costas:true = de costas); ver
                movimentos.js. Com "mao", os bracos sao resolvidos em 3D:
                mao  = [fora, baixo, para quem olha] a partir do ombro
                polo = para onde o cotovelo aponta; cam = graus da camera
                acima do horizonte; rec = graus do tronco deitado para tras
     fundo    : aparelho parado (SVG), atras de tudo
     eq       : (s, p) => ({atras, meio, frente}) aparelho que se move;
                meio = entre o tronco e o braco da frente                    */
const F = require('./figura.js');
const C = require('./corpo.js');
const QUADROS = 9;
const NUM = /-?\d+(?:\.\d+)?/g;
const RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;

function mistura(a, b, t) {
  const o = {};
  Object.keys(a).forEach(k => {
    o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mix(v, b[k][i], t))
      : (typeof a[k] === 'number' && typeof b[k] === 'number') ? mix(a[k], b[k], t) : a[k];
  });
  return o;
}
/* dois ossos: devolve [angulo1, angulo2] para sair de A e chegar em B */
function doisOssos(A, B, l1, l2, lado) {
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (d > l1 + l2 + 0.6) throw new Error('alvo fora do alcance: ' + d.toFixed(1));
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const a1 = F.ang(A, B) + lado * Math.acos(c) / RAD;
  return [a1, F.ang(F.add(A, F.mul(F.dir(a1), l1)), B)];
}
const entre = (P, t, p) => typeof P === 'function' ? P(p) : Array.isArray(P[0]) ? [mix(P[0][0], P[1][0], t), mix(P[0][1], P[1][1], t)] : P;
/* perna quase reta numa das poses: quem diz o lado e a outra */
const dobraPerna = (a, b, f, c) => Math.abs(Math.sin((b[c] - b[f]) * RAD)) > 0.2 ? dobra(b[f], b[c]) : dobra(a[f], a[c]);
/* para que lado a articulacao dobra na pose */
const dobra = (a1, a2) => Math.sin((a2 - a1) * RAD) < 0 ? 1 : -1;

/* bracos e tronco em 3D vistos de frente (ou de costas) por uma camera na altura "cam" */
function emPerspectiva(p) {
  const co = Math.cos((p.cam || 0) * RAD), se = Math.sin((p.cam || 0) * RAD), M = p.mao, d = Math.hypot(M[0], M[1], M[2]);
  const a = F.L.arm, b = F.L.fore;
  if (d > a + b) throw new Error('mao fora do alcance: ' + d.toFixed(1));
  const u = M.map(v => v / d), x = (a * a + d * d - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const esc = p.polo[0] * u[0] + p.polo[1] * u[1] + p.polo[2] * u[2], w = p.polo.map((v, i) => v - esc * u[i]), lw = Math.hypot(w[0], w[1], w[2]);
  const tela = v => [v[0], v[1] * co + v[2] * se], C = tela(u.map((v, i) => v * x + w[i] / lw * h)), H = tela(M);
  p.arm = F.ang([0, 0], C); p.kb = Math.hypot(C[0], C[1]) / a;
  p.fore = F.ang(C, H); p.kf = Math.hypot(H[0] - C[0], H[1] - C[1]) / b;
  p.ty = Math.cos(((p.rec || 0) - (p.cam || 0)) * RAD);
  return p;
}
function pose(e, t) {
  const c = e.anim, a = Object.assign({}, c.frente ? {} : e.ini, c.ini), b = Object.assign({}, c.frente ? {} : e.fim, c.fim);
  const p = mistura(a, b, t);
  if (c.frente) return p.mao ? emPerspectiva(p) : p;
  if (c.quadril) p.hip = c.quadril(p);
  let pe = c.pe && entre(c.pe, t, p);
  if (c.ponta) {
    const x = F.dir(p.foot), y = F.dir(p.foot + 90);
    pe = F.sub(c.ponta, F.add(F.mul(x, 13), F.mul(y, 9)));
    if (c.sobe) { p.hip = F.sub(pe, F.add(F.mul(F.dir(p.femur), F.L.femur), F.mul(F.dir(p.shin), F.L.shin))); pe = null; }
  }
  if (pe) [p.femur, p.shin] = doisOssos(p.hip, pe, F.L.femur, F.L.shin, dobraPerna(a, b, 'femur', 'shin'));
  if (c.pe2) [p.femur2, p.shin2] = doisOssos(p.hip, entre(c.pe2, t), F.L.femur, F.L.shin, dobraPerna(a, b, 'femur2', 'shin2'));
  const f = c.face || 1;
  if (c.pesolto !== undefined) p.foot = p.shin - (90 - c.pesolto) * f;
  if (c.pesolto2 !== undefined) p.foot2 = p.shin2 - (90 - c.pesolto2) * f;
  if (c.maoEm) { const s = F.skel(p); [p.arm, p.fore] = doisOssos(s.shoulder, c.maoEm(s, p), F.L.arm, F.L.fore, c.ladoMao || 1); }
  if (c.mao) {
    const ha = F.skel(a).hand, hb = F.skel(b).hand;
    [p.arm, p.fore] = doisOssos(F.skel(p).shoulder, [mix(ha[0], hb[0], t), mix(ha[1], hb[1], t)], F.L.arm, F.L.fore, dobra(b.arm, b.fore));
  }
  return p;
}
/* evita que um angulo pule de 180 para -180 e a peca de uma volta inteira */
function continuo(ps) {
  for (let i = 1; i < ps.length; i++) ['femur', 'shin', 'foot', 'femur2', 'shin2', 'foot2', 'arm', 'fore', 'torso', 'head'].filter(k => ps[i][k] !== undefined).forEach(k => {
    while (ps[i][k] - ps[i - 1][k] > 180) ps[i][k] -= 360;
    while (ps[i][k] - ps[i - 1][k] < -180) ps[i][k] += 360;
  });
  return ps;
}

/* cotovelo so dobra para a frente do corpo e joelho so para tras: para a geracao se
   alguma pose quebrar isso (dobra entre 0 e 172 graus, com folga de 3) */
function confere(e, ps) {
  const f = e.anim.face || 1;
  ps.forEach((p, i) => [['arm', 'fore', -f], ['arm2', 'fore2', -f], ['femur', 'shin', f], ['femur2', 'shin2', f]].forEach(j => {
    if (p[j[0]] === undefined || p[j[1]] === undefined) return;
    const d = ((((p[j[1]] - p[j[0]]) * j[2] + 90) % 360) + 360) % 360 - 90;
    if (d < -3 || d > 172.5) throw new Error(`${e.id}: ${j[1]} dobra errado no quadro ${i} (${Math.round(d)} graus)`);
  }));
}

/* nestes o movimento comeca em cima: a ida e a descida, que tem de ser a parte lenta */
const DESCE = ['ex-hack-squat', 'ex-agacho-smith', 'ex-stiff-halteres', 'ex-stiff-barra', 'ex-ab-wheel', 'ex-mergulho', 'ex-agacho-bulgaro', 'ex-afundo',
  'ex-agacho-livre', 'ex-agacho-goblet', 'ex-flexao', 'ex-triceps-banco', 'ex-pendulo', 'ex-belt-squat'];

function anima(e) {
  const c = e.anim, ps = [];
  for (let i = 0; i < QUADROS; i++) ps.push(pose(e, i / (QUADROS - 1)));
  if (!c.frente) confere(e, ps);
  const qs = continuo(ps).map(p => (c.fundo || '') + (c.frente ? C.corpoFrente(p, c.mus, c.eq(C.juntas(p), p), c.costas) : C.corpo(p, c.mus, c.eq ? c.eq(F.skel(p), p) : {}, c.face)));
  const nums = qs.map(q => q.match(NUM).map(Number));
  if (nums.some(x => x.length !== nums[0].length)) throw new Error('quadros com formatos diferentes: ' + e.id);
  const muda = nums[0].map((v, i) => nums.some(x => x[i] !== v));
  let i = 0;
  const molde = qs[0].replace(NUM, v => muda[i++] ? '~' : v);
  return Object.assign(DESCE.indexOf(e.id) >= 0 ? { d: 1 } : {}, { m: molde, q: nums.map(x => x.filter((_, k) => muda[k])) });
}

module.exports = Object.assign(anima, { pose });
