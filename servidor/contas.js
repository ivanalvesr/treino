/* Contas do Treino: telefone e senha. Fica no mesmo endereço do app, em /api, para o
   acesso viajar em cookie HttpOnly (o JavaScript da página não lê). Sem dependências.
   Uso:  node contas.js                      liga o servidor
         node contas.js convite "Maria"      cria um convite (vale 30 dias, uma vez)
         node contas.js recuperar 11912345678   novo código de recuperação para quem perdeu
         node contas.js voltar 11912345678      traz de volta os treinos apagados há menos de 30 dias */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";

const DIA = 86400000, SESSAO = 90 * DIA, CONVITE = 30 * DIA;
/* só isto entra na conta. Dado de saúde (SAUDE) só com o aceite, guardado na tabela saude; IA nunca */
const CHAVE = /^(s:\d{4}-\d{2}-\d{2}:[A-Za-z0-9_-]{1,12}|prog|dias|exs|nota|desc|adap|cardio)$/;
const SAUDE = /^(anam|med|sup)$/, SO_SAUDE = "chave IN ('anam','med','sup')";
const MAX_SAUDE = 200000, MAX_VALOR = 40000, MAX_CHAVES = 6000, PAGINA = 300, MAX_ENVIO = 1000000;
const JANELA = 15 * 60000, MAX_TEL = 5, MAX_IP = 30;
const N = 32768, R = 8, P = 3;
class Recusa extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const sha = (s) => createHash("sha256").update(s).digest("hex");

/* ---- senha ---- */
let naFila = 0, ultima = Promise.resolve();
/* um cálculo por vez: cada um usa 32 MB, e a VPS é dividida com outros sistemas */
function derivar(senha, sal) {
  if (naFila >= 20) throw new Recusa(503, "Muita gente entrando agora. Tente em um minuto.");
  naFila++;
  const conta = () => new Promise((ok, erro) => scrypt(senha.normalize("NFKC"), sal, 32, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? erro(e) : ok(k))));
  const r = ultima.then(conta).finally(() => naFila--);
  ultima = r.catch(() => {});
  return r;
}
async function embaralhar(senha) { const sal = randomBytes(16); return `${sal.toString("hex")}:${(await derivar(senha, sal)).toString("hex")}`; }
async function confere(senha, guardada) {
  const [sal, k] = guardada.split(":");
  return timingSafeEqual(await derivar(senha, Buffer.from(sal, "hex")), Buffer.from(k, "hex"));
}
const FALSA = `${"00".repeat(16)}:${"00".repeat(32)}`;      /* telefone sem conta gasta o mesmo tempo */

/* ---- códigos (sem 0/O, 1/I/L) ---- */
const LETRAS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const codigo = (n) => Array.from({ length: n }, (_, i) => (i && i % 5 === 0 ? "-" : "") + LETRAS[randomInt(LETRAS.length)]).join("");
const limpo = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

/* celular brasileiro, sempre como +55DDD9XXXXXXXX */
export function telefone(t) {
  let d = String(t || "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 13 && d.startsWith("55")) d = d.slice(2);
  /* só DDD que existe: sem isso, parte dos CPFs passaria por telefone */
  return /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])9\d{8}$/.test(d) ? "+55" + d : null;
}
export function senhaFraca(s, tel) {
  if (typeof s !== "string" || s.length < 8) return "A senha precisa de 8 caracteres ou mais.";
  if (s.length > 128) return "A senha passou de 128 caracteres.";
  const b = s.toLowerCase(), num = s.replace(/\D/g, "");
  if (new Set(b).size < 4 || "01234567890123456789 98765432109876543210 abcdefghijklmnopqrstuvwxyz qwertyuiopasdfghjklzxcvbnm".includes(b)
    || /^(senha|password|treino|academia|qwerty|brasil|mudar)[\W_]*\d*[\W_]*$/.test(b)) return "Essa senha é fácil de adivinhar. Escolha outra.";
  if (tel && num.length >= 8 && tel.includes(num)) return "Não use o seu telefone como senha.";
  return "";
}

export function abrirBanco(arquivo) {
  const db = new DatabaseSync(arquivo);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS contas(id TEXT PRIMARY KEY, tel TEXT UNIQUE NOT NULL, nome TEXT NOT NULL, senha TEXT NOT NULL, recup TEXT NOT NULL, criada INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS acessos(resumo TEXT PRIMARY KEY, conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE, visto INTEGER NOT NULL, vence INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS convites(resumo TEXT PRIMARY KEY, nota TEXT NOT NULL, vence INTEGER NOT NULL, usado INTEGER);
    CREATE TABLE IF NOT EXISTS tentativas(chave TEXT PRIMARY KEY, n INTEGER NOT NULL, ate INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS dados(conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE, chave TEXT NOT NULL, valor TEXT, rev INTEGER NOT NULL, apagado INTEGER, PRIMARY KEY(conta, chave));
    CREATE TABLE IF NOT EXISTS saude(conta TEXT PRIMARY KEY REFERENCES contas(id) ON DELETE CASCADE, aceite INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS dados_rev ON dados(conta, rev);`);
  return db;
}
export function criarConvite(db, nota) {
  const c = codigo(10);
  db.prepare("INSERT INTO convites VALUES(?,?,?,NULL)").run(sha(limpo(c)), String(nota || ""), Date.now() + CONVITE);
  return c;
}
export function novoCodigo(db, tel) {
  const c = codigo(20), t = telefone(tel);
  return t && db.prepare("UPDATE contas SET recup=? WHERE tel=?").run(sha(limpo(c)), t).changes ? c : null;
}

const ultimaRev = (db, conta) => db.prepare("SELECT MAX(rev) m FROM dados WHERE conta=?").get(conta).m || 0;
export function voltarApagados(db, tel) {
  const c = db.prepare("SELECT id FROM contas WHERE tel=?").get(telefone(tel) || ""); if (!c) return null;
  let rev = ultimaRev(db, c.id);
  const l = db.prepare("SELECT chave FROM dados WHERE conta=? AND apagado IS NOT NULL AND valor IS NOT NULL").all(c.id);
  for (const { chave } of l) db.prepare("UPDATE dados SET apagado=NULL, rev=? WHERE conta=? AND chave=?").run(++rev, c.id, chave);
  return l.length;
}
/* uma cópia do banco por dia, as 7 últimas */
export function copiarBanco(db, pasta) {
  fs.mkdirSync(pasta, { recursive: true });
  const nome = path.join(pasta, `contas-${new Date().toISOString().slice(0, 10)}.db`);
  if (!fs.existsSync(nome)) { fs.rmSync(nome + ".tmp", { force: true }); db.prepare("VACUUM INTO ?").run(nome + ".tmp"); fs.renameSync(nome + ".tmp", nome); }
  fs.readdirSync(pasta).filter((f) => /^contas-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().slice(0, -7).forEach((f) => fs.rmSync(path.join(pasta, f)));
  return nome;
}

export function criarContas(db, cfg) {
  const q = (s) => db.prepare(s);
  const nomeCookie = cfg.seguro ? "__Host-treino" : "treino";
  /* conta a tentativa ANTES de conferir: pedidos simultâneos não furam o limite */
  function tentar(chaves) {
    const agora = Date.now();
    q("DELETE FROM tentativas WHERE ate<?").run(agora);
    for (const [chave, max] of chaves) if ((q("SELECT n FROM tentativas WHERE chave=?").get(chave)?.n || 0) >= max) throw new Recusa(429, "Muitas tentativas. Espere 15 minutos e tente de novo.");
    for (const [chave] of chaves) q("INSERT INTO tentativas VALUES(?,1,?) ON CONFLICT(chave) DO UPDATE SET n=n+1").run(chave, agora + JANELA);
  }
  const acertou = (chaves) => chaves.forEach(([c]) => q("UPDATE tentativas SET n=n-1 WHERE chave=?").run(c));
  const limites = (tel, ip) => [["t:" + sha(tel || "-"), MAX_TEL], ["i:" + sha(ip), MAX_IP]];
  const cookie = (v, idade) => `${nomeCookie}=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${idade}${cfg.seguro ? "; Secure" : ""}`;
  function abrir(conta, res) {
    const t = randomBytes(32).toString("base64url"), agora = Date.now();
    q("DELETE FROM acessos WHERE vence<?").run(agora);
    q("INSERT INTO acessos VALUES(?,?,?,?)").run(sha(t), conta, agora, agora + SESSAO);
    res.setHeader("set-cookie", cookie(t, SESSAO / 1000));
  }
  function quem(req, res) {
    const t = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(nomeCookie + "="))?.slice(nomeCookie.length + 1);
    const a = t && q("SELECT a.resumo, a.visto, c.* FROM acessos a JOIN contas c ON c.id=a.conta WHERE a.resumo=? AND a.vence>?").get(sha(t), Date.now());
    if (!a) throw new Recusa(401, "Entre de novo com seu telefone e senha.");
    if (Date.now() - a.visto > DIA) {          /* quem usa o app não precisa entrar de novo */
      q("UPDATE acessos SET visto=?, vence=? WHERE resumo=?").run(Date.now(), Date.now() + SESSAO, a.resumo);
      res.setHeader("set-cookie", cookie(t, SESSAO / 1000));
    }
    return a;
  }
  const publica = (c) => ({ id: c.id, nome: c.nome, fim: c.tel.slice(-4),
    prog: q("SELECT valor FROM dados WHERE conta=? AND chave='prog' AND apagado IS NULL").get(c.id)?.valor || null });      /* sem prog, a conta ainda não tem treinos */
  const ERRADO = "Telefone ou senha não conferem.";

  const rotas = {
    async "POST criar"(b, ip, req, res) {
      const tel = telefone(b.telefone), nome = String(b.nome || "").replace(/\s+/g, " ").trim().slice(0, 30);
      if (!tel) throw new Recusa(400, "Digite o celular com DDD, por exemplo (11) 91234-5678.");
      if (!nome) throw new Recusa(400, "Digite o seu nome.");
      const fraca = senhaFraca(b.senha, tel); if (fraca) throw new Recusa(400, fraca);
      const lim = [["i:" + sha(ip), MAX_IP]]; tentar(lim);
      const conv = sha(limpo(b.convite)), vale = () => q("SELECT 1 FROM convites WHERE resumo=? AND usado IS NULL AND vence>?").get(conv, Date.now());
      if (!vale()) throw new Recusa(403, "Convite inválido, vencido ou já usado.");
      const senha = await embaralhar(b.senha), rec = codigo(20), id = randomUUID();
      db.exec("BEGIN IMMEDIATE");
      try {
        if (!vale()) throw new Recusa(403, "Convite inválido, vencido ou já usado.");
        if (q("SELECT 1 FROM contas WHERE tel=?").get(tel)) throw new Recusa(409, "Não deu para criar a conta com este telefone. Se você já tem conta, volte e entre.");
        q("INSERT INTO contas VALUES(?,?,?,?,?,?)").run(id, tel, nome, senha, sha(limpo(rec)), Date.now());
        q("UPDATE convites SET usado=? WHERE resumo=?").run(Date.now(), conv);
        db.exec("COMMIT");
      } catch (e) { db.exec("ROLLBACK"); throw e; }
      acertou(lim); abrir(id, res);
      return { conta: publica({ id, nome, tel }), recuperacao: rec };
    },
    async "POST entrar"(b, ip, req, res) {
      const tel = telefone(b.telefone), lim = limites(tel, ip); tentar(lim);
      const c = tel && q("SELECT * FROM contas WHERE tel=?").get(tel);
      const ok = await confere(String(b.senha || "").slice(0, 128), c ? c.senha : FALSA);
      if (!c || !ok) throw new Recusa(401, ERRADO);
      acertou(lim); abrir(c.id, res);
      return { conta: publica(c) };
    },
    async "POST recuperar"(b, ip, req, res) {
      const tel = telefone(b.telefone), lim = limites(tel, ip); tentar(lim);
      const c = tel && q("SELECT * FROM contas WHERE tel=?").get(tel), dado = sha(limpo(b.codigo));
      if (!c || !timingSafeEqual(Buffer.from(dado), Buffer.from(c.recup))) throw new Recusa(401, "Telefone ou código de recuperação não conferem.");
      const fraca = senhaFraca(b.senha, tel); if (fraca) { acertou(lim); throw new Recusa(400, fraca); }
      const rec = codigo(20), senha = await embaralhar(b.senha);
      /* só vale se o código ainda for o mesmo: dois pedidos juntos não usam o código duas vezes */
      if (!q("UPDATE contas SET senha=?, recup=? WHERE id=? AND recup=?").run(senha, sha(limpo(rec)), c.id, dado).changes) throw new Recusa(401, "Este código já foi usado.");
      q("DELETE FROM acessos WHERE conta=?").run(c.id);
      acertou(lim); abrir(c.id, res);
      return { conta: publica(c), recuperacao: rec };
    },
    async "GET eu"(b, ip, req, res) { return { conta: publica(quem(req, res)) }; },
    async "POST sair"(b, ip, req, res) {
      try { q("DELETE FROM acessos WHERE resumo=?").run(quem(req, res).resumo); } catch (e) { if (!(e instanceof Recusa)) throw e; }
      res.setHeader("set-cookie", cookie("", 0));
      return { ok: true };
    },
    async "POST senha"(b, ip, req, res) {
      const c = quem(req, res), lim = limites(c.tel, ip); tentar(lim);
      if (!(await confere(String(b.atual || "").slice(0, 128), c.senha))) throw new Recusa(403, "A senha atual não confere.");
      acertou(lim);
      const fraca = senhaFraca(b.senha, c.tel); if (fraca) throw new Recusa(400, fraca);
      q("UPDATE contas SET senha=? WHERE id=?").run(await embaralhar(b.senha), c.id);
      q("DELETE FROM acessos WHERE conta=?").run(c.id);      /* desconecta os outros aparelhos */
      abrir(c.id, res);
      return { conta: publica(c) };
    },
    async "POST nome"(b, ip, req, res) {
      const c = quem(req, res), nome = String(b.nome || "").replace(/\s+/g, " ").trim().slice(0, 30);
      if (!nome) throw new Recusa(400, "Digite o seu nome.");
      q("UPDATE contas SET nome=? WHERE id=?").run(nome, c.id);
      return { conta: publica({ ...c, nome }) };
    },
    /* o telefone é o que abre a conta: pede a senha, para um celular emprestado não levar a conta embora */
    async "POST telefone"(b, ip, req, res) {
      const c = quem(req, res), tel = telefone(b.telefone), lim = limites(c.tel, ip);
      if (!tel) throw new Recusa(400, "Digite o celular com DDD, por exemplo (11) 91234-5678.");
      tentar(lim);
      if (!(await confere(String(b.senha || "").slice(0, 128), c.senha))) throw new Recusa(403, "A senha não confere.");
      /* telefone ocupado também gasta tentativa: senão daria para descobrir quem tem conta */
      if (q("SELECT 1 FROM contas WHERE tel=? AND id<>?").get(tel, c.id)) throw new Recusa(409, "Não deu para usar este telefone.");
      q("UPDATE contas SET tel=? WHERE id=?").run(tel, c.id);
      acertou(lim);
      return { conta: publica({ ...c, tel }) };
    },
    /* aceite para guardar dado de saúde. Ao desligar, o conteúdo sai na hora; a linha vazia fica,
       para a contagem de revisões não voltar atrás e outro aparelho não perder nada */
    async "POST saude"(b, ip, req, res) {
      const c = quem(req, res);
      if (typeof b.ok !== "boolean") throw new Recusa(400, "Pedido inválido.");
      db.exec("BEGIN IMMEDIATE");
      try {
        if (b.ok) q("INSERT OR IGNORE INTO saude VALUES(?,?)").run(c.id, Date.now());
        else {
          q("DELETE FROM saude WHERE conta=?").run(c.id);
          q(`UPDATE dados SET valor=NULL, apagado=? WHERE conta=? AND ${SO_SAUDE}`).run(Date.now(), c.id);
        }
        db.exec("COMMIT");
      } catch (e) { db.exec("ROLLBACK"); throw e; }
      return { saude: b.ok };
    },
    /* O aparelho manda o que mudou e a revisão que conhecia de cada item. Se outro aparelho
       mexeu no meio, o item NÃO é gravado: volta o que está aqui, o aparelho une e manda de novo.
       Item que falta no aparelho nunca é apagado; apagar é um pedido explícito (v nulo). */
    async "POST sincronizar"(b, ip, req, res) {
      const c = quem(req, res);
      if (b.conta !== c.id) throw new Recusa(409, "Este aparelho está conectado em outra conta. Entre de novo.");
      const mudou = b.mudou, bom = Number.isSafeInteger;
      if (!Array.isArray(mudou) || mudou.length > PAGINA || !bom(b.rev) || b.rev < 0) throw new Recusa(400, "Pedido inválido.");
      for (const m of mudou) {
        if (!m || typeof m.k !== "string" || !(CHAVE.test(m.k) || SAUDE.test(m.k)) || !bom(m.r)) throw new Recusa(400, "Este dado não é guardado na conta.");
        if (m.v === null) continue;
        let ok = typeof m.v === "string" && m.v.length <= (SAUDE.test(m.k) || m.k === "cardio" ? MAX_SAUDE : MAX_VALOR);
        if (ok && m.k === "prog") ok = /^[\w-]{1,30}$/.test(m.v);
        else if (ok) try { const o = JSON.parse(m.v); ok = !!o && typeof o === "object" && !Array.isArray(o); } catch { ok = false; }
        if (!ok) throw new Recusa(400, "Pedido inválido.");
      }
      const agora = Date.now(), aceitos = {}, volta = new Map();
      db.exec("BEGIN IMMEDIATE");
      try {
        q("UPDATE dados SET valor=NULL WHERE conta=? AND apagado<? AND valor IS NOT NULL").run(c.id, agora - 30 * DIA);
        let rev = ultimaRev(db, c.id), n = q("SELECT COUNT(*) n FROM dados WHERE conta=?").get(c.id).n;
        const zerar = b.rev > rev, desde = zerar ? 0 : b.rev;      /* banco restaurado de uma cópia: o aparelho reenvia o que tem */
        const saude = !!q("SELECT 1 FROM saude WHERE conta=?").get(c.id);
        const linhas = q(`SELECT chave k, valor v, rev r, apagado ap FROM dados WHERE conta=? AND rev>? ${saude ? "" : `AND NOT ${SO_SAUDE}`} ORDER BY rev LIMIT ?`).all(c.id, desde, PAGINA + 1);
        const mais = linhas.length > PAGINA; if (mais) linhas.pop();
        const ate = mais ? linhas.at(-1).r : 0;
        for (const l of linhas) volta.set(l.k, l);
        for (const m of zerar ? [] : mudou) {
          if (SAUDE.test(m.k) && (!saude || m.v === null)) continue;      /* sem aceite não grava; apagar é pelo aceite */
          const l = q("SELECT chave k, valor v, rev r, apagado ap FROM dados WHERE conta=? AND chave=?").get(c.id, m.k);
          if ((l ? l.r : 0) !== m.r) { if (l) volta.set(m.k, l); else aceitos[m.k] = 0; continue; }
          if (!l && m.v === null) { aceitos[m.k] = 0; continue; }
          if (!l && ++n > MAX_CHAVES) throw new Recusa(413, "A conta chegou ao limite de treinos guardados.");
          rev++;
          if (m.v === null) q("UPDATE dados SET apagado=?, rev=? WHERE conta=? AND chave=?").run(agora, rev, c.id, m.k);
          else q("INSERT INTO dados VALUES(?,?,?,?,NULL) ON CONFLICT(conta,chave) DO UPDATE SET valor=excluded.valor, rev=excluded.rev, apagado=NULL").run(c.id, m.k, m.v, rev);
          aceitos[m.k] = rev; volta.delete(m.k);
        }
        const total = q("SELECT COUNT(*) n FROM dados WHERE conta=? AND apagado IS NULL AND chave LIKE 's:%'").get(c.id).n;
        db.exec("COMMIT");
        return { rev: ate || rev, zerar, mais, total, saude, aceitos, itens: [...volta.values()].map((l) => ({ k: l.k, r: l.r, v: l.ap ? null : l.v })) };
      } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
    async "POST apagar"(b, ip, req, res) {
      const c = quem(req, res), lim = limites(c.tel, ip); tentar(lim);
      if (!(await confere(String(b.senha || "").slice(0, 128), c.senha))) throw new Recusa(403, "A senha não confere.");
      acertou(lim); q("DELETE FROM contas WHERE id=?").run(c.id);
      res.setHeader("set-cookie", cookie("", 0));
      return { ok: true };
    },
  };

  async function corpo(req, max) {
    if (req.method === "GET") return {};
    if (!/^application\/json\b/.test(req.headers["content-type"] || "")) throw new Recusa(415, "Pedido inválido.");
    const partes = []; let n = 0;
    for await (const p of req) { if ((n += p.length) > max) throw new Recusa(413, "Pedido grande demais."); partes.push(p); }
    let o; try { o = JSON.parse(Buffer.concat(partes).toString("utf8")); } catch { /* cai na recusa */ }
    if (!o || typeof o !== "object" || Array.isArray(o)) throw new Recusa(400, "Pedido inválido.");
    return o;
  }

  return http.createServer(async (req, res) => {
    const url = req.url.split("?")[0];
    const responder = (status, obj) => { res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }); res.end(JSON.stringify(obj)); };
    if (!url.startsWith("/api/")) return cfg.site ? servirSite(cfg.site, url, res) : responder(404, { erro: "Não encontrado." });
    try {
      if (req.method === "GET" && url === "/api/saude") return responder(200, { ok: true });
      const rota = Object.hasOwn(rotas, `${req.method} ${url.replace("/api/conta/", "")}`) && url.startsWith("/api/conta/") && rotas[`${req.method} ${url.replace("/api/conta/", "")}`];
      if (!rota) throw new Recusa(404, "Não encontrado.");
      if (req.method !== "GET" && !cfg.origens.includes(req.headers.origin)) throw new Recusa(403, "Origem não permitida.");
      /* o proxy põe o endereço real no fim; sem proxy, o cabeçalho pode ser forjado e é ignorado */
      const ip = (cfg.proxy && (req.headers["x-forwarded-for"] || "").split(",").pop().trim()) || req.socket.remoteAddress;
      let max = 4096;
      if (url === "/api/conta/sincronizar") { quem(req, res); max = MAX_ENVIO; }      /* envio grande só de quem está conectado */
      responder(200, await rota(await corpo(req, max), ip, req, res));
    } catch (e) {
      if (e instanceof Recusa) return responder(e.status, { erro: e.message });
      console.error("Erro:", e.code || e.name);           /* sem telefone nem conteúdo no registro */
      responder(500, { erro: "O servidor falhou. Seu treino não foi alterado." });
    }
  });
}

/* só para testar no computador: entrega o app no mesmo endereço da API */
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function servirSite(pasta, url, res) {
  const nome = url === "/" ? "index.html" : url.slice(1);
  if (!/^(index\.html|sw\.js|manifest\.webmanifest|(icon|favicon)-[\w-]+\.png)$/.test(nome)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TIPOS[path.extname(nome)], "cache-control": "no-cache" });
  fs.createReadStream(path.join(pasta, nome)).pipe(res);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const env = process.env, arquivo = env.TREINO_BANCO || "contas.db", porta = +(env.TREINO_PORTA_CONTAS || 8360), [, , ordem, valor] = process.argv;
  const db = abrirBanco(arquivo);
  if (ordem === "convite") console.log(`Convite para ${valor || "alguém"} (30 dias, uma vez): ${criarConvite(db, valor)}`);
  else if (ordem === "recuperar") console.log(novoCodigo(db, valor) || "Não há conta com esse telefone.");
  else if (ordem === "voltar") { const n = voltarApagados(db, valor); console.log(n === null ? "Não há conta com esse telefone." : `Itens de volta: ${n}`); }
  else if (ordem) console.log("Ordens: convite \"Nome\" | recuperar TELEFONE | voltar TELEFONE");
  else {
    const local = !env.TREINO_ENDERECO, copiar = () => { try { copiarBanco(db, path.join(path.dirname(path.resolve(arquivo)), "copias")); } catch (e) { console.error("Cópia do banco falhou:", e.code || e.name); } };
    copiar(); setInterval(copiar, 6 * 3600000).unref();
    criarContas(db, { seguro: !local, proxy: !local, site: local ? path.join(import.meta.dirname, "..") : null,
      origens: local ? [`http://localhost:${porta}`, `http://127.0.0.1:${porta}`] : [env.TREINO_ENDERECO] })
      .listen(porta, env.HOST || "127.0.0.1", () => console.log(`Contas do Treino na porta ${porta}`));
  }
}
