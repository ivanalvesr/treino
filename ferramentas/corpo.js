'use strict';
/* Corpo detalhado das animacoes. Cada parte e uma PECA rigida, desenhada uma
   vez no index.html (<g id="c-...">) e so posicionada (translate + rotate) em
   cada quadro: da para ter forma e musculos sem pesar.

   Coordenadas das pecas: x anda ao longo do osso, a partir da articulacao de
   cima (no tronco e na cabeca, do quadril/ombro para cima).
   Bracos e pernas: y negativo = frente. Tronco e cabeca: y positivo = frente. */
const F = require('./figura.js');
const { n, add } = F;

/* contorno fechado e suave passando pelos pontos (Catmull-Rom -> Bezier) */
function suave(P) {
  const N = P.length, at = i => P[(i + N) % N];
  let d = `M${n(P[0][0])} ${n(P[0][1])}`;
  for (let i = 0; i < N; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n).join(' ')}`;
  }
  return d + 'Z';
}
const forma = (P, cls) => `<path${cls ? ` class="${cls}"` : ''} d="${suave(P)}"/>`;

const PECAS = {
  /* ---- corpo ---- */
  coxa: forma([[-6,-9],[6,-12],[18,-12.5],[30,-10],[40,-7.5],[46,-4],[46,4],[40,7],[28,9],[14,11],[0,11.5],[-9,6],[-11,-2]])
    + forma([[4,11],[14,10.6],[28,8.6],[40,6.6],[30,4.5],[16,5.5]], 'somb'),
  perna: forma([[-5,-6],[4,-7],[14,-6],[28,-5],[40,-4],[44,0],[40,4],[30,5],[20,8.5],[12,10],[4,8],[-4,5.5]])
    + forma([[4,7.4],[12,9.4],[20,8],[30,4.6],[20,3],[10,3.5]], 'somb'),
  pe: forma([[-7,-3],[0,-5],[6,-2],[14,2],[18,5],[18,8.5],[6,9],[-7,9],[-9,4]]),
  braco: forma([[-5,-6],[3,-7.5],[12,-8],[20,-7],[27,-5],[31,-2],[31,3],[26,5.5],[16,7],[7,7.5],[-2,7],[-7,2]])
    + forma([[5,7],[16,6.6],[26,5],[18,2.5],[8,3]], 'somb'),
  antebraco: forma([[-4,-4.5],[4,-6],[10,-6],[18,-4.5],[26,-3.2],[28,0],[26,3.2],[16,4.5],[8,5.5],[0,5],[-5,1]])
    + forma([[21,-4],[27,-5.5],[32,-3],[32,3],[27,5],[21,3.5]]),
  tronco: forma([[-7,6],[0,9.5],[12,8.5],[22,9],[32,13],[40,13],[47,8],[50,2],[49,-6],[43,-11.5],[34,-13],[22,-10],[12,-7.5],[4,-10],[-4,-12.5],[-10,-8],[-11,0]])
    + forma([[30,11.5],[29,6],[32,1],[28,4],[27,10]], 'somb'),
  cabeca: forma([[0,-6],[8,-5],[14,-5],[14,5],[8,4.5],[0,6]])
    + forma([[28,0],[26,7],[20,9.3],[17,10.8],[13,9],[8.5,8],[8,3],[10,-4],[14,-9],[21,-9.5],[26,-6]])
    + forma([[28.8,0],[27,7],[23,8.6],[22,3],[17,0],[12,-6.5],[15,-9.8],[22,-10],[27,-6]], 'roupa'),
  /* ---- roupa ---- */
  bermuda: forma([[5,9.6],[-1,9.6],[-7,6],[-11,0],[-10,-8],[-4,-12.6],[4,-10],[6,0]]),
  bermudacoxa: forma([[-6,-9.2],[6,-12.3],[19,-12.8],[20,0],[18,10.8],[8,11.6],[0,11.8],[-9,6],[-11,-2]]),
  /* ---- musculos ---- */
  quadriceps: forma([[8,-11.4],[18,-12],[30,-9.6],[40,-6.6],[41,-2],[32,0],[20,-1],[10,-4]]),
  gluteo: forma([[3,-9.8],[-4,-12.2],[-10,-7.6],[-10,-1],[-3,-2],[3,-5]]),
  biceps: forma([[4,-6.8],[12,-7.6],[20,-6.6],[26,-4.2],[24,-0.5],[14,0.8],[6,-1.5]]),
  isquios: forma([[8,10.4],[18,9.9],[30,8],[40,5.8],[41,2],[30,2],[18,3],[9,5]]),
  panturrilha: forma([[3,7],[12,9.4],[20,8],[28,5],[24,2],[12,1.5],[4,3]]),
  lombar: forma([[5,-9],[13,-7.3],[22,-9],[27,-9],[24,-4],[12,-3],[6,-4]]),
  flexores: forma([[1,-4.6],[8,-5.6],[16,-4.4],[20,-2],[12,0],[3,-0.5]]),
  deltoidepost: forma([[-5,3],[0,6.4],[8,7],[12,5],[6,1.5],[-1,-0.5]]),
  peito: forma([[24,9],[29,11.4],[34,13],[40,13],[45,9],[44,3],[35,1.5],[27,4]]),
  abdomen: forma([[4,9],[12,8.2],[21,8.6],[28,10.6],[28,5],[20,3.4],[8,3.4]]),
  deltoide: forma([[-5,-2],[-2,-5.8],[4,-7.4],[11,-7.4],[13,-4],[7,-0.5],[-2,1]]),
  triceps: forma([[4,7],[12,7],[22,6],[28,4],[26,1.4],[14,1.2],[5,3]]),
  costas: forma([[12,-7],[22,-9.5],[34,-12.4],[42,-11],[41,-4],[32,0],[22,-2],[14,-4]])
};
/* em que osso cada musculo fica preso e depois de qual parte e pintado */
const ONDE = { quadriceps: 'coxa', gluteo: 'quadril', isquios: 'coxa', panturrilha: 'perna', lombar: 'tronco', biceps: 'braco', flexores: 'antebraco', deltoidepost: 'braco', costas: 'tronco', peito: 'tronco', abdomen: 'tronco', deltoide: 'braco', triceps: 'braco' };

/* ---- corpo visto de frente (ou de costas) ----
   Tronco, cabeca e pe em coordenadas da tela, a partir do quadril ou tornozelo;
   coxa e perna ao longo do osso; os bracos sao os mesmos do perfil. */
const sim = P => P.concat(P.slice().reverse().filter(p => p[0]).map(p => [-p[0], p[1]]));
Object.assign(PECAS, {
  ftronco: forma(sim([[0,-49],[6,-51],[13,-48],[18.5,-43],[18.5,-34],[14.5,-22],[12,-11],[13,-2],[12,7],[0,10]])),
  fcabeca: forma(sim([[0,-49],[5,-48],[5,-58],[8.6,-64],[9.3,-72],[7,-79],[0,-81.5]])).replace('81.5','81.5'),
  fcabelo: forma(sim([[0,-73],[6,-73.5],[8.8,-68],[10,-73],[7.5,-81],[0,-83.5]])),
  fnuca: forma(sim([[0,-59],[5,-60],[9,-66],[10,-73],[7.5,-81],[0,-83.5]])),
  fbermuda: forma(sim([[0,-8],[12,-8],[13.4,-2],[13,7],[0,11]])),
  fcoxa: forma([[-5,-6.5],[8,-8.5],[24,-7.5],[40,-5.5],[45,0],[40,5.5],[24,7],[8,7.5],[-5,6]]),
  fbermudacoxa: forma([[-6,-7],[8,-9],[21,-8.6],[21,8],[8,8],[-6,6.5]]),
  fperna: forma([[-4,-5],[6,-6],[14,-6.8],[28,-4.6],[41,-3.4],[41,3.4],[28,4.6],[13,6.6],[4,5.6],[-4,5]]),
  fpe: forma(sim([[0,-5],[4.5,-3],[6.5,4],[6,9],[0,9.5]])),
  fpeito: forma([[1,-43],[9,-45],[15,-42],[16,-35],[9,-30.5],[1.5,-32]]),
  fcostas: forma([[1,-50],[8,-47],[14,-42],[13,-34],[7,-28],[1,-22]]),
  fadutor: forma([[3,1.5],[5,7],[16,8],[30,6.6],[41,4.8],[38,1.6],[22,0]]),
  fgluteo: forma([[10.5,-10],[14,-7],[17,0],[18,9],[14.5,11],[12.5,2]])
});

/* face -1 espelha as pecas (de brucos, por exemplo) */
const T = (p, a, face) => `translate(${n(p[0])} ${n(p[1])})rotate(${n(a)})${face < 0 ? 'scale(1 -1)' : ''}`;
const usa = (id, tr, cls) => `<use href="#c-${id}" class="${cls}" transform="${tr}"/>`;

/* p = pose; mus = {forte:[...], leve:[...]}; eq = {atras, meio, frente} */
function corpo(p, mus, eq, face) {
  const s = F.skel(p), pe = p.foot || 0, LONGE = [5, -3];
  const T = (o, a) => module.exports.T(o, a, face);
  const tr = {
    tronco: T(s.hip, p.torso), quadril: T(s.hip, p.torso), cabeca: T(s.shoulder, s.headA),
    coxa: T(s.hip, p.femur), perna: T(s.knee, p.shin), pe: T(s.ankle, pe),
    braco: T(s.shoulder, p.arm), antebraco: T(s.elbow, p.fore)
  };
  /* o lado de tras acompanha o da frente, a nao ser que a pose diga outra coisa */
  const tr2 = s.knee2 ? Object.assign({}, tr, { coxa: T(s.hip, p.femur2), perna: T(s.knee2, p.shin2), pe: T(s.ankle2, p.foot2 || 0) }) : Object.assign({}, tr);
  if (s.elbow2) Object.assign(tr2, { braco: T(s.shoulder, p.arm2), antebraco: T(s.elbow2, p.fore2) });
  const pinta = osso => ['leve', 'forte'].map(f => ((mus && mus[f]) || []).filter(m => ONDE[m] === osso)
    .map(m => usa(m, tr[osso], f === 'forte' ? 'mus' : 'mus2')).join('')).join('');
  const perna = (cls, t = tr) => usa('pe', t.pe, cls === 'cont' ? cls : cls + ' tenis') + usa('perna', t.perna, cls) + usa('coxa', t.coxa, cls);
  const braco = (cls, t = tr) => usa('braco', t.braco, cls) + usa('antebraco', t.antebraco, cls);
  const longe = x => `<g transform="translate(${LONGE[0]} ${LONGE[1]})">${x}</g>`;

  return (eq.atras || '')
    + longe(perna('longe', tr2) + braco('longe', tr2))
    + usa('cabeca', tr.cabeca, 'pele') + usa('tronco', tr.tronco, 'cont') + usa('tronco', tr.tronco, 'pele')
    + usa('bermuda', tr.tronco, 'roupa') + pinta('tronco')
    + perna('cont') + perna('pele') + usa('bermudacoxa', tr.coxa, 'roupa') + pinta('coxa') + pinta('perna') + pinta('quadril')
    + (eq.meio || '')
    + braco('cont') + braco('pele') + pinta('braco') + pinta('antebraco')
    + (eq.frente || '');
}

/* posicoes das juntas de frente; o final 2 e o lado esquerdo da tela */
function juntas(p) {
  const [cx, hy] = p.hip, o = { hip: p.hip, shoulder: [cx + 15.5, hy - 41], quadril: [cx + 7.5, hy + 4] };
  const anda = (a, ang, l) => add(a, F.mul(F.dir(ang), l)), esp = q => [2 * cx - q[0], q[1]];
  const kb = p.kb === undefined ? 1 : p.kb, kf = p.kf === undefined ? 1 : p.kf, k = p.k || 1;
  o.elbow = anda(o.shoulder, p.arm, F.L.arm * kb); o.hand = anda(o.elbow, p.fore, F.L.fore * kf);
  o.knee = anda(o.quadril, p.coxa, F.L.femur * k); o.ankle = anda(o.knee, p.perna, F.L.shin);
  const solto = p.arm2 !== undefined;
  o.cotovelo2 = solto ? anda(o.shoulder, p.arm2, F.L.arm) : o.elbow;         /* antes de espelhar */
  o.hand2 = esp(solto ? anda(o.cotovelo2, p.fore2, F.L.fore) : o.hand);
  o.elbow2 = esp(o.cotovelo2); o.knee2 = esp(o.knee);
  return o;
}
function corpoFrente(p, mus, eq, costas) {
  const s = juntas(p), esc = k => k === undefined ? '' : `scale(${k.toFixed(2)} 1)`;
  const espelho = x => `<g transform="translate(${2 * p.hip[0]} 0)scale(-1 1)">${x}</g>`;
  const centro = `translate(${n(p.hip[0])} ${n(p.hip[1])})`;
  const pinta = (onde, tr) => ['leve', 'forte'].map(f => mus[f].filter(m => onde.indexOf(m) >= 0)
    .map(m => usa(m, tr, f === 'forte' ? 'mus' : 'mus2')).join('')).join('');
  const perna = () => ['cont', 'pele'].map(c => usa('fcoxa', T(s.quadril, p.coxa) + esc(p.k), c) + usa('fpe', T(s.ankle, 0), c === 'cont' ? c : c + ' tenis')
    + (c === 'pele' ? usa('fbermudacoxa', T(s.quadril, p.coxa) + esc(p.k), 'roupa') + pinta(['fadutor'], T(s.quadril, p.coxa) + esc(p.k)) : '') + usa('fperna', T(s.knee, p.perna), c)).join('');
  const braco = lado => {
    const solto = lado === 2 && p.arm2 !== undefined;
    const b = T(s.shoulder, solto ? p.arm2 : p.arm) + esc(p.kb), a = T(solto ? s.cotovelo2 : s.elbow, solto ? p.fore2 : p.fore) + esc(p.kf);
    return ['cont', 'pele'].map(c => usa('braco', b, c) + usa('antebraco', a, c)).join('') + (solto && mus.um ? '' : pinta(['deltoide', 'triceps', 'biceps'], b));
  };
  const pernas = perna() + espelho(perna()), bracos = braco(1) + espelho(braco(2)) + (eq.bracos || '');
  const dorso = usa('fcabeca', centro, 'cont') + usa('fcabeca', centro, 'pele') + usa(costas ? 'fnuca' : 'fcabelo', centro, 'roupa')
    + usa('ftronco', centro, 'cont') + usa('ftronco', centro, 'pele') + (costas ? '' : `<path class="lin" transform="${centro}" d="M0 -43V-8M-13 -44C-8 -46 -4 -45 0 -43C4 -45 8 -46 13 -44M-15 -33C-10 -29 -4 -30 0 -32C4 -30 10 -29 15 -33M-7 -25H7M-7 -18H7"/>`)
    + (costas ? `<path class="lin" transform="${centro}" d="M0 -48V-10"/>` : '') + usa('fbermuda', centro, 'roupa');
  const lados = q => { const x = pinta(q, centro); return x && x + espelho(x); };
  return (eq.atras || '') + (costas
    ? pernas + (eq.meio || '') + bracos + dorso + lados(['fcostas'])
    : dorso + lados(['fpeito']) + pernas + lados(['fgluteo']) + (eq.meio || '') + bracos) + (eq.frente || '');
}

/* ---------- aparelhos ---------- */
const g = (tr, x) => `<g transform="${tr}">${x}</g>`;
const aco = (d, w) => `<path class="aco" d="${d}"${w ? ` stroke-width="${w}"` : ''}/>`;
const estofado = (x, y, w, h) => `<rect class="estof" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
const disco = r => `<circle class="disco" r="${r}"/><circle class="aro" r="${n(r * 0.62)}"/><circle class="eixo" r="2.6"/>`;
/* halter visto de lado, preso na mao */
const halter = '<path class="aco" d="M-8 0H8" stroke-width="4"/><rect class="disco" x="-15" y="-7" width="8" height="14" rx="2"/><rect class="disco" x="7" y="-7" width="8" height="14" rx="2"/>';
const rolo = '<circle class="estof" r="6"/>';
const em = (p, x) => g(`translate(${n(p[0])} ${n(p[1])})`, x);
const chao = aco('M14 184H186', 3);

/* divisoes musculares: linhas finas por cima de cada peca */
const LINHAS = {
  coxa: 'M20 -5C27 -6 34 -4 40 -1M30 -9C36 -7.5 40 -4 39 -1M20 4C28 3.5 35 3 41 2.5M42 -5C45 -3 45 0 43 2',
  perna: 'M5 -3C14 -2.5 24 -2 34 -2M5 1.5C12 1.5 19 3 25 6.5M24 2.5C30 2 34 1.5 37 1',
  braco: 'M-1 -7C5 -4.5 10 -1.5 13 0C10 2 5 5 1 7M13 0C18 .4 23 .5 28 0M15 5.5C19 5 22 3.8 24 2',
  antebraco: 'M2 1C8 0 14 -.5 21 -1M3 -3C8 -3.2 12 -2.8 17 -2M24 -3.5L24 3.5',
  tronco: 'M28.5 12C27 8 28 3 33 -1M9 5C16 4.2 22 4.6 28 6M13 4.6L13.5 8.5M18 4.4L18.5 8.5M23 4.8L23.6 9'
    + 'M23 2.5L27 0M19 1.5L23 -1M15 .5L19 -2M11 -6C18 -4 26 -2.5 38 -3M40 -10C42 -5 45 -1 49 1',
  cabeca: 'M2 -2.5C7 -.5 11 1.5 14 3',
  quadriceps: 'M10 -8C20 -8.6 30 -6.6 39 -4.4M22 -3.4C29 -3.4 35 -3.2 40 -3.6',
  peito: 'M31 8C35 9 40 8.5 44 6',
  abdomen: 'M13 4.4L13.5 8.2M18 4.2L18.5 8.4M23 4.4L23.6 9',
  deltoide: 'M-2 -3C3 -4 7 -4 11 -4.6',
  triceps: 'M7 5C14 5 20 4.4 26 3',
  gluteo: 'M1 -8C-4 -8 -7 -5 -8 -2',
  biceps: 'M6 -4.4C13 -5 20 -4.4 25 -2.4',
  flexores: 'M3 -2.6C8 -3.2 13 -2.6 18 -2',
  deltoidepost: 'M-3 2.5C2 4 6 4.6 11 4.8',
  costas: 'M15 -6C24 -7 33 -9 41 -9M18 -3.6C26 -4 34 -5.4 41 -6.4'
};

const defs = Object.keys(PECAS).map(k => `<g id="c-${k}">${PECAS[k]}${LINHAS[k] ? `<path class="lin" d="${LINHAS[k]}"/>` : ''}</g>`).join('\n');
module.exports = { corpo, corpoFrente, juntas, defs, T, g, em, aco, estofado, disco, halter, rolo, chao, add };
