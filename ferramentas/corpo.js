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
/* ventre muscular: vai da origem O=[a,b] a insercao I=[a,b] por duas curvas (os
   pontos de controle de cada lado) e leva n fibras, que correm como as bordas e
   se juntam no tendao, mais um brilho no lado iluminado */
function ventre(O, cima, baixo, I, nf) {
  const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], xy = p => n(p[0]) + ' ' + n(p[1]);
  const lado = t => [m(O[0], O[1], t), m(cima[0], baixo[0], t), m(cima[1], baixo[1], t), m(I[0], I[1], t)];
  const faixa = (t, u) => { const a = lado(t), b = lado(u); return `M${xy(a[0])}C${a.slice(1).map(xy).join(' ')}L${xy(b[3])}C${[b[2], b[1], b[0]].map(xy).join(' ')}Z`; };
  let fibras = '';
  for (let i = 1; i <= nf; i++) { const a = lado(i / (nf + 1)); fibras += `M${xy(a[0])}C${a.slice(1).map(xy).join(' ')}`; }
  return `<path class="ventre" d="${faixa(0, 1)}"/><path class="luz" d="${faixa(.2, .45)}"/><path class="fib" d="${fibras}"/>`;
}
const tendao = P => forma(P, 'tend');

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
    + forma([[28.8,0],[27,7],[23,8.6],[22,3],[17,0],[12,-6.5],[15,-9.8],[22,-10],[27,-6]], 'roupa')
    + '<ellipse class="olho" cx="19.2" cy="6.8" rx="1.1" ry=".9"/>',
  /* ---- roupa ---- */
  bermuda: forma([[5,9.6],[-1,9.6],[-7,6],[-11,0],[-10,-8],[-4,-12.6],[4,-10],[6,0]]),
  bermudacoxa: forma([[-6,-9.2],[6,-12.3],[19,-12.8],[20,0],[18,10.8],[8,11.6],[0,11.8],[-9,6],[-11,-2]]),
  /* ---- musculos ---- (ventre: origem, curva de cima, curva de baixo, insercao) */
  quadriceps: ventre([[7,-6.5],[8,-1]], [[17,-6],[30,-6]], [[18,3.5],[31,2.5]], [[40,-4],[39,-1]], 5)
    + ventre([[6,-11.6],[7,-8]], [[16,-13],[28,-12]], [[16,-6],[28,-5.2]], [[39,-6.6],[39,-5]], 4)
    + tendao([[38,-6.6],[43,-5.4],[46,-3.6],[45,-2],[41,-2.2],[38,-3.4]]),
  gluteo: ventre([[6.5,-7.5],[7.5,-2]], [[5,-5],[1,-1.5]], [[5,0],[1,1.5]], [[-2,.5],[-2,1.5]], 3)
    + ventre([[4.5,-9.4],[-6,-11.5]], [[5,-5],[0,-1]], [[-11.5,-10],[-11.5,-5]], [[-4,.5],[-9,-1]], 6),
  isquios: ventre([[6,8.5],[8,3.5]], [[16,10.6],[30,9]], [[18,3],[30,3.2]], [[42,5.2],[41.5,3.4]], 4)
    + ventre([[7,10.4],[6.5,8.8]], [[16,11.8],[28,10]], [[16,10],[28,8.4]], [[42,6.4],[42,5.2]], 1)
    + tendao([[39,6.4],[45,5.4],[45,3.6],[39,3.8]]),
  panturrilha: ventre([[9,1],[12,2.5]], [[16,0],[24,1.6]], [[18,3],[25,6]], [[33,3],[33,4.2]], 3)
    + tendao([[23,6.6],[32,4.8],[41,3.8],[41,2.4],[32,3],[24,4.4]])
    + ventre([[1,1.5],[2,6.6]], [[8,1],[16,2.5]], [[8,11.5],[17,10]], [[24,4.6],[24,7]], 5),
  lombar: ventre([[0,-10],[1,-5]], [[8,-5.6],[18,-8]], [[8,-2.6],[18,-3.4]], [[29,-10],[29,-6]], 4),
  peito: ventre([[26.5,9.4],[38.4,13]], [[27,3],[34,0]], [[41,11],[43,6]], [[41,0],[43.5,1.5]], 6)
    + ventre([[39.2,12.8],[46,8.5]], [[42,10],[44,6]], [[47,7],[47,4]], [[44,1.6],[46,2]], 2),
  abdomen: ventre([[4,0],[4,3.6]], [[10,0],[18,.5]], [[10,4],[18,4]], [[27,1.5],[27,4.2]], 3)
    + [[3,8.7],[9.4,15],[15.7,21.3],[22,27.4]].map((x, i) => forma([[x[0],4.8],[x[0]+1,4.4],[x[1]-1,4.4],[x[1],4.8],[x[1],[8,7.9,8.4,9.8][i]],[x[1]-1,[8.4,8.3,8.8,10.4][i]],[x[0]+1,[8.9,8.3,8.3,9][i]],[x[0],[8.6,8,8,8.6][i]]])).join(''),
  costas: ventre([[8,-7.2],[10,-1.5]], [[20,-11],[32,-13.5]], [[20,0],[31,1.5]], [[41,-4.5],[39,-1]], 7)
    + ventre([[34,-12],[32,-9.6]], [[38,-11.8],[41,-9]], [[36,-8],[40,-6]], [[44,-5],[43,-3.6]], 2)
    + ventre([[36,-12.8],[38,-11.4]], [[42,-12.4],[47,-9.8]], [[42,-9.8],[46,-7]], [[50,-5],[49,-3.5]], 2),
  biceps: ventre([[13,-1],[14,1.6]], [[18,-1.4],[23,-1.4]], [[19,2.6],[25,1]], [[29,-1.5],[29,-.3]], 1)
    + ventre([[3,-5.6],[5,-2.5]], [[10,-9.2],[20,-8.8]], [[12,-.9],[21,-1.4]], [[27,-3.6],[27,-2]], 5)
    + tendao([[25.6,-3.9],[31,-2.4],[31,-1.2],[25.6,-1.8]]),
  triceps: ventre([[4,2],[5,5.6]], [[10,.4],[18,1]], [[10,5.4],[18,5.2]], [[24,2.2],[24,3.4]], 3)
    + ventre([[3,5.8],[4,6.8]], [[10,5.8],[18,5.4]], [[11,9],[20,7.4]], [[25,3.6],[25.5,4.6]], 2)
    + tendao([[22,2.6],[29,1.4],[30.5,3],[28,4.6],[23,4.8]]),
  deltoide: ventre([[-4.6,2.2],[-2,5]], [[1,3.4],[8,2]], [[3,6.6],[9,4]], [[14,-.6],[14,.2]], 2)
    + ventre([[-3,-5.2],[-4.4,-2.6]], [[3,-9.2],[9,-7.4]], [[2,-4.6],[8,-4]], [[14,-2.6],[14,-1.8]], 2)
    + ventre([[-5,-2.2],[-5.4,1.6]], [[1,-4.8],[8,-4]], [[1,3.2],[8,1.8]], [[14.5,-1.9],[14.5,-.8]], 4),
  deltoidepost: ventre([[-5,-1],[-5,1.6]], [[1,-2],[8,-1.8]], [[2,2],[9,1]], [[14.5,-1],[14.5,0]], 2)
    + ventre([[-5,2],[-1,6]], [[2,2],[9,1]], [[4,8.4],[10,5]], [[15,0],[15,1]], 4),
  flexores: ventre([[1,-.8],[2,3]], [[8,-1],[14,-.6]], [[8,5.4],[14,3.6]], [[21,0],[21,1.6]], 3)
    + ventre([[-2,-4],[0,-1.5]], [[6,-7.2],[13,-5.6]], [[6,-1.5],[13,-1.5]], [[21,-2.6],[21,-1.4]], 3)
};
/* em que osso cada musculo fica preso e depois de qual parte e pintado */
const ONDE = { quadriceps: 'coxa', gluteo: 'quadril', isquios: 'coxa', panturrilha: 'perna', lombar: 'tronco', biceps: 'braco', flexores: 'antebraco', deltoidepost: 'braco', costas: 'tronco', peito: 'tronco', abdomen: 'tronco', deltoide: 'braco', triceps: 'braco' };

/* ---- corpo visto de frente (ou de costas) ----
   Tronco, cabeca e pe em coordenadas da tela, a partir do quadril ou tornozelo;
   coxa e perna ao longo do osso; os bracos sao os mesmos do perfil. */
const sim = P => P.concat(P.slice().reverse().filter(p => p[0]).map(p => [-p[0], p[1]]));
Object.assign(PECAS, {
  ftronco: forma(sim([[0,-49],[6,-51],[13,-48],[18.5,-43],[18.5,-34],[14.5,-22],[12,-11],[13,-2],[12,7],[0,10]])),
  fcabeca: forma(sim([[0,-49],[5,-48],[5,-58],[8.6,-64],[9.3,-72],[7,-79],[0,-81.5]])) + '<ellipse class="olho" cx="-3.7" cy="-69.8" rx=".9" ry="1.1"/><ellipse class="olho" cx="3.7" cy="-69.8" rx=".9" ry="1.1"/>',
  fcabelo: forma(sim([[0,-73],[6,-73.5],[8.8,-68],[10,-73],[7.5,-81],[0,-83.5]])),
  fnuca: forma(sim([[0,-59],[5,-60],[9,-66],[10,-73],[7.5,-81],[0,-83.5]])),
  fbermuda: forma(sim([[0,-8],[12,-8],[13.4,-2],[13,7],[0,11]])),
  fcoxa: forma([[-5,-6.5],[8,-8.5],[24,-7.5],[40,-5.5],[45,0],[40,5.5],[24,7],[8,7.5],[-5,6]]),
  fbermudacoxa: forma([[-6,-7],[8,-9],[21,-8.6],[21,8],[8,8],[-6,6.5]]),
  fperna: forma([[-4,-5],[6,-6],[14,-6.8],[28,-4.6],[41,-3.4],[41,3.4],[28,4.6],[13,6.6],[4,5.6],[-4,5]]),
  fpe: forma(sim([[0,-5],[4.5,-3],[6.5,4],[6,9],[0,9.5]])),
  fpeito: ventre([[1,-42.2],[1.4,-31.5]], [[6,-43.8],[12,-43.6]], [[6,-28],[13,-30]], [[16.5,-41],[16.5,-37.5]], 6)
    + ventre([[1.5,-44.4],[1.2,-42.6]], [[6,-46.8],[12,-46.2]], [[6,-44],[12,-44]], [[17,-43],[17,-41.4]], 1),
  fcostas: ventre([[.8,-28.5],[1.2,-13]], [[5,-32],[10,-37]], [[9,-16.5],[16.5,-27]], [[14.5,-40.5],[17,-38]], 6)
    + ventre([[6,-39],[8,-35.6]], [[9,-42],[13,-43]], [[11,-36.4],[14,-39.5]], [[16.5,-42.8],[16.5,-41]], 3)
    + ventre([[.6,-50],[.6,-30]], [[4,-49],[9,-46.5]], [[2.5,-36],[7,-40.5]], [[15,-45],[13,-43]], 6),
  fadutor: ventre([[2,-1.5],[3,1]], [[10,-1],[20,1]], [[10,2.8],[20,2.8]], [[30,2.4],[30,3.2]], 2)
    + ventre([[3,1.5],[5,6.5]], [[14,3],[26,3]], [[14,8.6],[28,7.4]], [[41,3],[41,4.8]], 4),
  fgluteo: ventre([[10,-9],[14.4,-7]], [[11,-2],[13,5]], [[17.5,-2],[19,5]], [[15,11],[17,11]], 4)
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

  /* o braco passa na frente do tronco: o musculo principal aparece por transparencia */
  const raio = ((mus && mus.forte) || []).filter(m => m === 'peito' || m === 'costas' || m === 'abdomen').map(m => usa(m, tr.tronco, 'raio')).join('');
  return sombra([s.hip[0], s.knee[0], s.ankle[0], s.shoulder[0]]) + (eq.atras || '')
    + longe(perna('longe', tr2) + braco('longe', tr2))
    + usa('cabeca', tr.cabeca, 'pele') + usa('tronco', tr.tronco, 'cont') + usa('tronco', tr.tronco, 'pele')
    + usa('bermuda', tr.tronco, 'roupa') + pinta('tronco')
    + perna('cont') + perna('pele') + usa('bermudacoxa', tr.coxa, 'roupa') + pinta('coxa') + pinta('perna') + pinta('quadril')
    + (eq.meio || '')
    + braco('cont') + braco('pele') + raio + pinta('braco') + pinta('antebraco')
    + (eq.frente || '');
}

/* posicoes das juntas de frente; o final 2 e o lado esquerdo da tela */
function juntas(p) {
  const [cx, hy] = p.hip, o = { hip: p.hip, shoulder: [cx + 15.5, hy - 41 * (p.ty || 1)], quadril: [cx + 7.5, hy + 4] };
  const anda = (a, ang, l) => add(a, F.mul(F.dir(ang), l)), esp = q => [2 * cx - q[0], q[1]];
  const kb = p.kb === undefined ? 1 : p.kb, kf = p.kf === undefined ? 1 : p.kf, k = p.k || 1;
  o.elbow = anda(o.shoulder, p.arm, F.L.arm * kb); o.hand = anda(o.elbow, p.fore, F.L.fore * kf);
  o.knee = anda(o.quadril, p.coxa, F.L.femur * k); o.ankle = anda(o.knee, p.perna, F.L.shin * (p.ks || 1));
  const solto = p.arm2 !== undefined;
  o.cotovelo2 = solto ? anda(o.shoulder, p.arm2, F.L.arm) : o.elbow;         /* antes de espelhar */
  o.hand2 = esp(solto ? anda(o.cotovelo2, p.fore2, F.L.fore) : o.hand);
  o.elbow2 = esp(o.cotovelo2); o.knee2 = esp(o.knee);
  return o;
}
function corpoFrente(p, mus, eq, costas) {
  const s = juntas(p), esc = k => k === undefined ? '' : `scale(${k.toFixed(2)} 1)`;
  const espelho = x => `<g transform="translate(${2 * p.hip[0]} 0)scale(-1 1)">${x}</g>`;
  /* tronco reclinado encurta na altura (ty); a cabeca segue o pescoco, menos achatada (kh) */
  const ty = p.ty || 1, kh = p.kh || 1, centro = `translate(${n(p.hip[0])} ${n(p.hip[1])})` + (ty === 1 ? '' : `scale(1 ${ty.toFixed(2)})`);
  const cabeca = ty === 1 ? centro : `translate(${n(p.hip[0])} ${n(p.hip[1] + 49 * (kh - ty))})scale(1 ${kh.toFixed(2)})`;
  const pinta = (onde, tr) => ['leve', 'forte'].map(f => mus[f].filter(m => onde.indexOf(m) >= 0)
    .map(m => usa(m, tr, f === 'forte' ? 'mus' : 'mus2')).join('')).join('');
  const perna = () => ['cont', 'pele'].map(c => usa('fcoxa', T(s.quadril, p.coxa) + esc(p.k), c) + usa('fpe', T(s.ankle, 0), c === 'cont' ? c : c + ' tenis')
    + (c === 'pele' ? usa('fbermudacoxa', T(s.quadril, p.coxa) + esc(p.k), 'roupa') + pinta(['fadutor'], T(s.quadril, p.coxa) + esc(p.k)) : '') + usa('fperna', T(s.knee, p.perna) + esc(p.ks), c)).join('');
  const braco = lado => {
    const solto = lado === 2 && p.arm2 !== undefined;
    const b = T(s.shoulder, solto ? p.arm2 : p.arm) + esc(p.kb), a = T(solto ? s.cotovelo2 : s.elbow, solto ? p.fore2 : p.fore) + esc(p.kf);
    return ['cont', 'pele'].map(c => usa('braco', b, c) + usa('antebraco', a, c)).join('') + (solto && mus.um ? '' : pinta(['deltoide', 'triceps', 'biceps'], b));
  };
  const pernas = perna() + espelho(perna()), bracos = braco(1) + espelho(braco(2)) + (eq.bracos || '');
  const dorso = usa('fcabeca', cabeca, 'cont') + usa('fcabeca', cabeca, 'pele fr') + usa(costas ? 'fnuca' : 'fcabelo', cabeca, 'roupa fr')
    + usa('ftronco', centro, 'cont') + usa('ftronco', centro, 'pele fr') + (costas ? '' : `<path class="lin" transform="${centro}" d="M0 -43V-8M-13 -44C-8 -46 -4 -45 0 -43C4 -45 8 -46 13 -44M-15 -33C-10 -29 -4 -30 0 -32C4 -30 10 -29 15 -33M-7 -25H7M-7 -18H7"/>`)
    + (costas ? `<path class="lin" transform="${centro}" d="M0 -48V-10"/>` : '') + usa('fbermuda', centro, 'roupa fr');
  const lados = q => { const x = pinta(q, centro); return x && x + espelho(x); };
  return sombra([s.ankle[0], 2 * p.hip[0] - s.ankle[0]]) + (eq.atras || '') + (costas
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
  antebraco: 'M2 1C8 0 14 -.5 21 -1M3 -3C8 -3.2 12 -2.8 17 -2M22.6 -3.4V3.2M27.4 -2.4H32M27.4 0H32.2M27.4 2.4H31.6M25 -4.6C27.4 -4 28 -2.6 27.4 -1',
  pe: 'M-8.4 6.4H18M5 -1.2L7.6 -3.4M8.6 .8L11 -1.4',
  fpe: 'M-6 6.6H6M-2.4 -.6H2.4M-2.8 1.8H2.8',
  fcabeca: 'M-5.6 -71.8C-4.6 -72.5 -3.2 -72.5 -2.2 -72M5.6 -71.8C4.6 -72.5 3.2 -72.5 2.2 -72M-.9 -66.2H.9M-2.4 -62.6C-1 -61.9 1 -61.9 2.4 -62.6',
  tronco: 'M28.5 12C27 8 28 3 33 -1M9 5C16 4.2 22 4.6 28 6M13 4.6L13.5 8.5M18 4.4L18.5 8.5M23 4.8L23.6 9'
    + 'M23 2.5L27 0M19 1.5L23 -1M15 .5L19 -2M11 -6C18 -4 26 -2.5 38 -3M40 -10C42 -5 45 -1 49 1',
  cabeca: 'M2 -2.5C7 -.5 11 1.5 14 3M21.2 5.4V8.2M12.4 6.6V8.8M14.6 -2.6C14 -.4 16 .4 18 -.2C20 -1 19.8 -3.6 17.8 -3.6',
};

/* volume: sombra nas duas bordas da peca, como num cilindro. As pecas ao longo do
   osso usam "s-"; as de frente (tronco e cabeca, em coordenadas da tela), "sf-" */
const tons = (id, eixo, cor) => `<linearGradient id="${id}" x1="0" y1="0" x2="${eixo === 'x' ? 1 : 0}" y2="${eixo === 'x' ? 0 : 1}">`
  + [[0, 1], [.3, 0], [.58, 0], [1, 1]].map(s => `<stop offset="${s[0]}" style="stop-color:var(--${cor}${s[1] ? '-s' : ''})"/>`).join('') + '</linearGradient>';
const volume = ['pele', 'roupa', 'mus', 'mus2'].map(c => tons('s-' + c, 'y', c) + tons('sf-' + c, 'x', c)).join('')
  + '<radialGradient id="s-chao"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
  + '<radialGradient id="s-disco" cx=".38" cy=".32" r=".8"><stop offset="0" style="stop-color:var(--disco-l)"/><stop offset="1" style="stop-color:var(--disco)"/></radialGradient>';
/* sombra no chao, embaixo de onde o corpo esta */
function sombra(xs) {
  const a = Math.min.apply(null, xs), b = Math.max.apply(null, xs);
  return `<ellipse class="chao" cx="${n((a + b) / 2)}" cy="186" rx="${n((b - a) / 2 + 20)}" ry="6"/>`;
}

const defs = volume + '\n' + Object.keys(PECAS).map(k => `<g id="c-${k}">${PECAS[k]}${LINHAS[k] ? `<path class="lin" d="${LINHAS[k]}"/>` : ''}</g>`).join('\n');
module.exports = { corpo, corpoFrente, juntas, defs, T, g, em, aco, estofado, disco, halter, rolo, chao, add };
