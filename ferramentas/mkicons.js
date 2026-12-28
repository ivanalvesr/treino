'use strict';
/* Gera os icones PNG do app sem dependencias: rasteriza um halter e codifica
   PNG com zlib do proprio Node. */
const fs = require('fs'), zlib = require('zlib');

const T = (function () { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = T[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* distancia assinada a um retangulo arredondado (coords normalizadas) */
function sdRR(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
}
/* Desenhos (unidade = lado do icone, centro em 0,0). Devolvem a cobertura 0/1 por forma */
const gira = (x, y, g) => { const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const caixa = (x, y, cx, cy, hw, hh, r) => sdRR(x, y, cx, cy, hw, hh, r) < 0;
/* halter: barra, anilha alta e anilha baixa de cada lado, com respiro entre elas */
const halter = (x, y) => caixa(x, y, 0, 0, 0.13, 0.036, 0) || [-1, 1].some(l =>
  caixa(x, y, l * 0.172, 0, 0.05, 0.2, 0.045) || caixa(x, y, l * 0.283, 0, 0.042, 0.135, 0.04) || caixa(x, y, l * 0.35, 0, 0.03, 0.036, 0.03));
/* T formado por uma barra com anilhas e a haste */
const letra = (x, y) => caixa(x, y, 0, -0.15, 0.36, 0.042, 0.042) || caixa(x, y, 0, 0.06, 0.056, 0.25, 0.05)
  || [-1, 1].some(l => caixa(x, y, l * 0.215, -0.15, 0.042, 0.155, 0.04) || caixa(x, y, l * 0.305, -0.15, 0.034, 0.105, 0.034));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const cor = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const ESTILOS = {
  /* fundo escuro do app, halter na diagonal com degrade azul */
  noite: { fundo: (x, y) => mix(cor('#1d2736'), cor('#0a0d12'), y + 0.5), forma: (x, y) => { const q = gira(x, y, 35); return halter(q[0], q[1]); }, tinta: (x, y) => mix(cor('#2f7bff'), cor('#5fe0ff'), x - y + 0.5) },
  /* degrade azul, halter branco na diagonal */
  azul: { fundo: (x, y) => mix(cor('#45b4ff'), cor('#2350f0'), (x + y) * 0.8 + 0.5), forma: (x, y) => { const q = gira(x, y, 35); return halter(q[0], q[1]); }, tinta: () => cor('#ffffff') },
  /* a letra T feita com a barra */
  letra: { fundo: (x, y) => mix(cor('#1d2736'), cor('#0a0d12'), y + 0.5), forma: letra, tinta: (x, y) => mix(cor('#5fe0ff'), cor('#2f7bff'), y + 0.45) }
};
const ESTILO = 'noite';

/* maskable: fundo inteiro e desenho menor, porque o aparelho corta as bordas */
function render(S, maskable, estilo, escala) {
  const e = ESTILOS[estilo || ESTILO], k = escala || (maskable ? 0.8 : 1), buf = Buffer.alloc(S * S * 4), SS = 4;
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    let cov = 0, gl = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const x = (px + (sx + 0.5) / SS) / S - 0.5, y = (py + (sy + 0.5) / SS) / S - 0.5;
      if (maskable || sdRR(x, y, 0, 0, 0.5, 0.5, 0.23) < 0) { cov++; if (e.forma(x / k, y / k)) gl++; }
    }
    const x = (px + 0.5) / S - 0.5, y = (py + 0.5) / S - 0.5, o = (py * S + px) * 4;
    mix(e.fundo(x, y), e.tinta(x / k, y / k), cov ? gl / cov : 0).forEach((v, i) => { buf[o + i] = Math.round(v); });
    buf[o + 3] = Math.round(cov / (SS * SS) * 255);
  }
  return png(S, S, buf);
}

if (require.main === module) {
  const OUT = require('path').join(__dirname, '..') + '/';
  /* no tamanho da aba do navegador o desenho ocupa mais espaco, para nao sumir */
  const arqs = { 'icon-192.png': render(192, false), 'icon-512.png': render(512, false), 'icon-512-maskable.png': render(512, true), 'favicon-48.png': render(48, false, ESTILO, 1.12) };
  Object.keys(arqs).forEach(f => fs.writeFileSync(OUT + f, arqs[f]));
  console.log('icones gerados:', Object.keys(arqs).map(f => f + ' ' + arqs[f].length + 'B').join(', '));
}
module.exports = { render, ESTILOS };
