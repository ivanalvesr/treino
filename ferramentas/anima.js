'use strict';
/* Gera o movimento de um exercicio a partir das poses ini e fim.
   Interpola ANGULOS (os ossos nao encolhem no meio do caminho) e emite
   quadros-chave compactos: um molde de SVG com lacunas "~" e, por quadro,
   so os numeros que mudam. O app interpola entre os quadros.

   Campo "anim" em exercicios.js (e o que liga a animacao):
     ini, fim : ajustes sobre as poses paradas, so para a animacao
     pe       : [x,y] tornozelo fixo — a perna e resolvida pela posicao do pe
     mao      : true — a mao anda em linha reta e o cotovelo acompanha
     mus      : {forte:[...], leve:[...]} musculos (nomes em ONDE, no corpo.js)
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
/* para que lado a articulacao dobra na pose */
const dobra = (a1, a2) => Math.sin((a2 - a1) * RAD) < 0 ? 1 : -1;

function pose(e, t) {
  const c = e.anim, a = Object.assign({}, e.ini, c.ini), b = Object.assign({}, e.fim, c.fim);
  const p = mistura(a, b, t);
  if (c.pe) [p.femur, p.shin] = doisOssos(p.hip, c.pe, F.L.femur, F.L.shin, dobra(b.femur, b.shin));
  if (c.mao) {
    const ha = F.skel(a).hand, hb = F.skel(b).hand;
    [p.arm, p.fore] = doisOssos(F.skel(p).shoulder, [mix(ha[0], hb[0], t), mix(ha[1], hb[1], t)], F.L.arm, F.L.fore, dobra(b.arm, b.fore));
  }
  return p;
}
/* evita que um angulo pule de 180 para -180 e a peca de uma volta inteira */
function continuo(ps) {
  for (let i = 1; i < ps.length; i++) ['femur', 'shin', 'arm', 'fore', 'torso', 'head'].forEach(k => {
    while (ps[i][k] - ps[i - 1][k] > 180) ps[i][k] -= 360;
    while (ps[i][k] - ps[i - 1][k] < -180) ps[i][k] += 360;
  });
  return ps;
}

module.exports = function anima(e) {
  const c = e.anim, ps = [];
  for (let i = 0; i < QUADROS; i++) ps.push(pose(e, i / (QUADROS - 1)));
  const qs = continuo(ps).map(p => (c.fundo || '') + C.corpo(p, c.mus, c.eq ? c.eq(F.skel(p), p) : {}));
  const nums = qs.map(q => q.match(NUM).map(Number));
  if (nums.some(x => x.length !== nums[0].length)) throw new Error('quadros com formatos diferentes: ' + e.id);
  const muda = nums[0].map((v, i) => nums.some(x => x[i] !== v));
  let i = 0;
  const molde = qs[0].replace(NUM, v => muda[i++] ? '~' : v);
  return { m: molde, q: nums.map(x => x.filter((_, k) => muda[k])) };
};
