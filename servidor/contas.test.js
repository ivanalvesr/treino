import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { abrirBanco, criarContas, criarConvite, novoCodigo, voltarApagados, copiarBanco, telefone, senhaFraca } from "./contas.js";

const ORIGEM = "https://app.test", SENHA = "cavalo azul 7", TEL = "(11) 91234-5678";
async function casa(t, cfg) {
  const db = abrirBanco(":memory:"), srv = criarContas(db, { seguro: true, proxy: true, origens: [ORIGEM], ...cfg });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); t.after(() => srv.close());
  const pedir = async (rota, corpo, h = {}, metodo = "POST") => {
    const r = await fetch(`http://127.0.0.1:${srv.address().port}/api/conta/${rota}`, { method: metodo, headers: { origin: ORIGEM, "content-type": "application/json", "x-forwarded-for": "1.1.1.1", ...h }, body: metodo === "POST" ? JSON.stringify(corpo || {}) : undefined });
    const sc = r.headers.get("set-cookie") || "";
    return { status: r.status, sc, cookie: sc.split(";")[0], ...(await r.json()) };
  };
  const criar = (tel = TEL, extra) => pedir("criar", { telefone: tel, senha: SENHA, nome: "Ana", convite: criarConvite(db, "x"), ...extra });
  return { db, pedir, criar, eu: (cookie) => pedir("eu", null, { cookie }, "GET") };
}

test("telefone é sempre guardado do mesmo jeito", () => {
  for (const t of ["11912345678", "(11) 91234-5678", "+55 11 91234-5678", "011 91234 5678"]) assert.equal(telefone(t), "+5511912345678");
  for (const t of ["", null, "1191234567", "1132345678", "01912345678x9", "529.982.247-25"]) assert.equal(telefone(t), null);
});
test("senha fácil é recusada", () => {
  for (const s of ["curta1", "12345678", "aaaaaaaa", "senha123", "Treino2026!", "11912345678", "qwertyuiop", undefined]) assert.ok(senhaFraca(s, "+5511912345678"), String(s));
  assert.equal(senhaFraca(SENHA, "+5511912345678"), "");
});
test("cadastro, entrada e saída", async (t) => {
  const c = await casa(t), a = await c.criar();
  assert.equal(a.status, 200); assert.equal(a.conta.nome, "Ana"); assert.equal(a.conta.fim, "5678"); assert.match(a.recuperacao, /^(\w{5}-){3}\w{5}$/);
  for (const p of [/^__Host-treino=/, /HttpOnly/, /Secure/, /SameSite=Strict/]) assert.match(a.sc, p);
  assert.equal((await c.eu(a.cookie)).conta.nome, "Ana");
  const e = await c.pedir("entrar", { telefone: "11912345678", senha: SENHA });
  assert.equal(e.status, 200); assert.notEqual(e.cookie, a.cookie);
  await c.pedir("sair", {}, { cookie: a.cookie });
  assert.equal((await c.eu(a.cookie)).status, 401); assert.equal((await c.eu(e.cookie)).status, 200);
});
test("convite vale uma vez, mesmo com pedidos ao mesmo tempo", async (t) => {
  const c = await casa(t), convite = criarConvite(c.db, "x");
  const r = await Promise.all(["11911111111", "11922222222", "11933333333"].map((tel) => c.criar(tel, { convite })));
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 403, 403]);
  assert.equal((await c.criar(TEL, { convite: "AAAAA-AAAAA" })).status, 403);
  const v = criarConvite(c.db, "x"); c.db.exec("UPDATE convites SET vence=1 WHERE usado IS NULL"); assert.equal((await c.criar(TEL, { convite: v })).status, 403);
});
test("troca de nome e de telefone", async (t) => {
  const c = await casa(t), a = await c.criar(), h = { cookie: a.cookie }; await c.criar("21912345678");
  assert.equal((await c.pedir("nome", { nome: "Bia" })).status, 401);
  assert.equal((await c.pedir("nome", { nome: "  " }, h)).status, 400);
  assert.equal((await c.pedir("nome", { nome: " Ana   Lima " }, h)).conta.nome, "Ana Lima");
  assert.equal((await c.eu(a.cookie)).conta.nome, "Ana Lima");
  assert.equal((await c.pedir("telefone", { telefone: "31912345678", senha: SENHA })).status, 401);
  assert.equal((await c.pedir("telefone", { telefone: "31912345678", senha: "errada demais" }, h)).status, 403);
  assert.equal((await c.pedir("telefone", { telefone: "123", senha: SENHA }, h)).status, 400);
  assert.equal((await c.pedir("telefone", { telefone: "21912345678", senha: SENHA }, h)).status, 409);
  assert.equal((await c.pedir("telefone", { telefone: "31912344321", senha: SENHA }, h)).conta.fim, "4321");
  assert.equal((await c.pedir("entrar", { telefone: "31912344321", senha: SENHA })).status, 200);
  assert.equal((await c.pedir("entrar", { telefone: TEL, senha: SENHA })).status, 401);
});
test("cardio entra na conta sem o aceite de saúde, mesmo com anos de registro", async (t) => {
  const c = await casa(t), a = await c.criar(), m = {};
  for (let i = 0; i < 1500; i++) m["r" + i] = { d: "2026-12-01", tipo: "caminhada", min: 15, esf: "leve", t: 1 };
  const v = JSON.stringify({ t: 1, m }), sinc = (mudou, rev = 0) => c.pedir("sincronizar", { conta: a.conta.id, rev, mudou }, { cookie: a.cookie });
  assert.ok(v.length > 40000);
  const r = await sinc([{ k: "cardio", v, r: 0 }]); assert.equal(r.status, 200); assert.equal(r.aceitos.cardio, 1);
  assert.equal((await sinc([])).itens[0].v, v);
  assert.equal((await sinc([{ k: "cardios", v, r: 0 }])).status, 400);
});
test("telefone repetido não cria outra conta nem gasta o convite", async (t) => {
  const c = await casa(t); await c.criar(); const convite = criarConvite(c.db, "x");
  assert.equal((await c.criar(TEL, { convite })).status, 409);
  assert.equal((await c.criar("21912345678", { convite })).status, 200);
});
test("erro igual para senha errada e telefone sem conta", async (t) => {
  const c = await casa(t); await c.criar();
  const a = await c.pedir("entrar", { telefone: TEL, senha: "errada demais" }), b = await c.pedir("entrar", { telefone: "21987654321", senha: "errada demais" });
  assert.equal(a.status, 401); assert.deepEqual([a.status, a.erro], [b.status, b.erro]);
});
test("cinco erros bloqueiam o telefone, também em paralelo e de outro lugar", async (t) => {
  const c = await casa(t); await c.criar();
  const r = await Promise.all(Array.from({ length: 9 }, (_, i) => c.pedir("entrar", { telefone: TEL, senha: "errada demais" }, { "x-forwarded-for": "2.2.2." + i })));
  assert.equal(r.filter((x) => x.status === 401).length, 5); assert.equal(r.filter((x) => x.status === 429).length, 4);
  assert.equal((await c.pedir("entrar", { telefone: TEL, senha: SENHA }, { "x-forwarded-for": "9.9.9.9" })).status, 429);
  c.db.exec("UPDATE tentativas SET ate=1"); assert.equal((await c.pedir("entrar", { telefone: TEL, senha: SENHA })).status, 200);
});
test("endereço forjado antes do proxy não zera o limite", async (t) => {
  const c = await casa(t); let s;
  for (let i = 0; i < 31; i++) s = (await c.criar(TEL, { convite: "ERRADO" + i }, 0), await c.pedir("criar", { telefone: TEL, senha: SENHA, nome: "A", convite: "X" }, { "x-forwarded-for": `7.7.7.${i}, 5.5.5.5` })).status;
  assert.equal(s, 429);
});
test("recuperação troca a senha, gasta o código e desconecta os aparelhos", async (t) => {
  const c = await casa(t), a = await c.criar(), nova = "outra senha boa 9";
  assert.equal((await c.pedir("recuperar", { telefone: TEL, codigo: "ERRADO", senha: nova })).status, 401);
  assert.equal((await c.pedir("recuperar", { telefone: TEL, codigo: a.recuperacao, senha: "12345678" })).status, 400);
  const r = await c.pedir("recuperar", { telefone: TEL, codigo: a.recuperacao.toLowerCase().replaceAll("-", " "), senha: nova });
  assert.equal(r.status, 200); assert.notEqual(r.recuperacao, a.recuperacao);
  assert.equal((await c.eu(a.cookie)).status, 401); assert.equal((await c.eu(r.cookie)).status, 200);
  assert.equal((await c.pedir("recuperar", { telefone: TEL, codigo: a.recuperacao, senha: nova })).status, 401);
  assert.equal((await c.pedir("entrar", { telefone: TEL, senha: SENHA })).status, 401);
  const adm = novoCodigo(c.db, TEL); assert.equal((await c.pedir("recuperar", { telefone: TEL, codigo: adm, senha: SENHA })).status, 200);
  assert.equal(novoCodigo(c.db, "21900000000"), null);
});
test("trocar a senha desconecta os outros; apagar pede a senha e só apaga a própria conta", async (t) => {
  const c = await casa(t), a = await c.criar(), b = await c.criar("21912345678", { nome: "Bia" }), outro = await c.pedir("entrar", { telefone: TEL, senha: SENHA });
  assert.equal((await c.pedir("senha", { atual: "não é essa", senha: "nova senha 88" }, { cookie: a.cookie })).status, 403);
  const n = await c.pedir("senha", { atual: SENHA, senha: "nova senha 88" }, { cookie: a.cookie });
  assert.equal((await c.eu(outro.cookie)).status, 401); assert.equal((await c.eu(n.cookie)).conta.nome, "Ana");
  assert.equal((await c.pedir("apagar", { senha: SENHA }, { cookie: n.cookie })).status, 403);
  assert.equal((await c.pedir("apagar", { senha: "nova senha 88" }, { cookie: n.cookie })).status, 200);
  assert.equal((await c.eu(n.cookie)).status, 401); assert.equal((await c.eu(b.cookie)).conta.nome, "Bia");
});
test("outro site não consegue agir pela pessoa; acesso vencido não entra", async (t) => {
  const c = await casa(t), a = await c.criar();
  for (const h of [{ origin: "https://mal.test" }, { origin: "" }]) assert.equal((await c.pedir("apagar", { senha: SENHA }, { cookie: a.cookie, ...h })).status, 403);
  assert.equal((await c.pedir("entrar", {}, { "content-type": "text/plain" })).status, 415);
  assert.equal((await c.pedir("constructor", {})).status, 404);
  c.db.exec("UPDATE acessos SET vence=1"); assert.equal((await c.eu(a.cookie)).status, 401);
});
test("o banco não guarda senha, código nem acesso legíveis", async (t) => {
  const c = await casa(t), a = await c.criar();
  const tudo = JSON.stringify(["contas", "acessos", "convites"].map((x) => c.db.prepare(`SELECT * FROM ${x}`).all()));
  for (const s of [SENHA, a.recuperacao, a.recuperacao.replaceAll("-", ""), a.cookie.split("=")[1]]) assert.ok(!tudo.includes(s));
});

/* ---- sincronização ---- */
const S1 = "s:2026-12-01:A1", V = (n) => JSON.stringify({ d: "2026-12-01", w: "A1", t: n, e: {} });
async function comConta(t) {
  const c = await casa(t), a = await c.criar();
  const sinc = (mudou = [], rev = 0, extra) => c.pedir("sincronizar", { conta: a.conta.id, rev, mudou, ...extra }, { cookie: a.cookie });
  return { ...c, a, sinc };
}
test("treino enviado volta para outro aparelho", async (t) => {
  const c = await comConta(t), e = await c.sinc([{ k: S1, v: V(1), r: 0 }, { k: "prog", v: "masculino", r: 0 }]);
  assert.equal(e.status, 200); assert.equal(e.total, 1); assert.deepEqual(e.itens, []);
  const o = await c.sinc(); assert.equal(o.itens.find((i) => i.k === S1).v, V(1)); assert.equal(o.rev, e.rev);
  assert.deepEqual((await c.sinc([], o.rev)).itens, []);
  assert.equal((await c.eu(c.a.cookie)).conta.prog, "masculino");
});
test("quem não viu a última versão não grava por cima", async (t) => {
  const c = await comConta(t), r1 = (await c.sinc([{ k: S1, v: V(1), r: 0 }])).aceitos[S1];
  const r2 = (await c.sinc([{ k: S1, v: V(2), r: r1 }], r1)).aceitos[S1]; assert.ok(r2 > r1);
  const x = await c.sinc([{ k: S1, v: V(3), r: r1 }], r1);
  assert.equal(x.aceitos[S1], undefined); assert.deepEqual(x.itens, [{ k: S1, r: r2, v: V(2) }]);
  const y = await c.sinc([{ k: S1, v: null, r: r1 }], r2); assert.equal(y.itens[0].v, V(2)); assert.equal(y.total, 1);
});
test("aparelho vazio não apaga; apagar é explícito e volta em 30 dias", async (t) => {
  const c = await comConta(t), r = (await c.sinc([{ k: S1, v: V(1), r: 0 }])).aceitos[S1];
  assert.equal((await c.sinc()).total, 1);
  const a = await c.sinc([{ k: S1, v: null, r }], r); assert.equal(a.total, 0);
  assert.equal((await c.sinc([], r)).itens[0].v, null);
  assert.equal(voltarApagados(c.db, TEL), 1); assert.equal((await c.sinc([], a.rev)).itens[0].v, V(1));
  const b = (await c.sinc()).itens[0]; await c.sinc([{ k: S1, v: null, r: b.r }], b.r);
  c.db.exec("UPDATE dados SET apagado=1"); await c.sinc(); assert.equal(voltarApagados(c.db, TEL), 0);
});
test("IA e chave estranha são recusadas, e nada do pacote entra", async (t) => {
  const c = await comConta(t);
  for (const k of ["ia", "iacod", "s:2026-12-01", "__proto__", "s:2026-12-01:A1:x"]) assert.equal((await c.sinc([{ k: S1, v: V(1), r: 0 }, { k, v: "{}", r: 0 }])).status, 400, k);
  for (const v of ["x", "[]", "null", 5, undefined, '{"a":"' + "x".repeat(40001) + '"}']) assert.equal((await c.sinc([{ k: S1, v, r: 0 }])).status, 400);
  assert.equal((await c.sinc()).total, 0);
});
test("dado de saúde só entra com o aceite, e desligar apaga o conteúdo na hora", async (t) => {
  const c = await comConta(t), med = '{"m":{"2026-12-28":{"t":1,"peso":96}}}', aceite = (ok, h) => c.pedir("saude", { ok }, { cookie: c.a.cookie, ...h });
  const cru = () => JSON.stringify(c.db.prepare("SELECT * FROM dados").all());
  const n = await c.sinc([{ k: S1, v: V(1), r: 0 }, { k: "med", v: med, r: 0 }]);
  assert.equal(n.status, 200); assert.equal(n.saude, false); assert.equal(n.aceitos.med, undefined); assert.ok(n.aceitos[S1]); assert.ok(!cru().includes("peso"));
  assert.equal((await aceite("sim")).status, 400); assert.equal((await aceite(true, { cookie: "" })).status, 401); assert.equal((await aceite(true, { origin: "https://mal.test" })).status, 403);
  assert.equal((await aceite(true)).saude, true); await aceite(true);
  const s = await c.sinc([{ k: "med", v: med, r: 0 }, { k: "anam", v: '{"t":1,"r":{}}', r: 0 }], n.rev); assert.equal(s.saude, true); assert.ok(s.aceitos.med && s.aceitos.anam);
  assert.equal((await c.sinc()).itens.find((i) => i.k === "med").v, med);
  await c.sinc([{ k: "med", v: null, r: s.aceitos.med }], s.rev); assert.ok(cru().includes("peso"));
  assert.equal((await aceite(false)).saude, false); assert.ok(!cru().includes("peso"));
  const d = await c.sinc(); assert.deepEqual(d.itens.map((i) => i.k), [S1]); assert.equal(d.total, 1);
  assert.equal((await c.sinc([], s.rev)).zerar, false); assert.equal(voltarApagados(c.db, TEL), 0);
  await aceite(true); const v = await c.sinc([{ k: "med", v: med, r: 0 }], s.rev); assert.equal(v.itens[0].v, null);
  assert.ok((await c.sinc([{ k: "med", v: med, r: v.itens[0].r }], v.rev)).aceitos.med);
  await c.pedir("apagar", { senha: SENHA }, { cookie: c.a.cookie }); assert.equal(c.db.prepare("SELECT COUNT(*) n FROM saude").get().n, 0);
});
test("uma conta não lê nem grava na outra", async (t) => {
  const c = await comConta(t); await c.sinc([{ k: S1, v: V(1), r: 0 }]);
  const b = await c.criar("21912345678"), sinc = (conta) => c.pedir("sincronizar", { conta, rev: 0, mudou: [] }, { cookie: b.cookie });
  assert.equal((await sinc(c.a.conta.id)).status, 409); assert.deepEqual((await sinc(b.conta.id)).itens, []);
  assert.equal((await c.pedir("sincronizar", { conta: c.a.conta.id, rev: 0, mudou: [] })).status, 401);
  await c.pedir("apagar", { senha: SENHA }, { cookie: c.a.cookie }); assert.equal(c.db.prepare("SELECT COUNT(*) n FROM dados").get().n, 0);
});
test("histórico longo vem em páginas, sem faltar nem repetir", async (t) => {
  const c = await comConta(t), ks = Array.from({ length: 700 }, (_, i) => `s:${new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10)}:A1`);
  for (let i = 0; i < 700; i += 300) await c.sinc(ks.slice(i, i + 300).map((k) => ({ k, v: V(1), r: 0 })));
  let rev = 0, vistos = [], r; do { r = await c.sinc([], rev); rev = r.rev; vistos.push(...r.itens.map((i) => i.k)); } while (r.mais);
  assert.equal(vistos.length, 700); assert.equal(new Set(vistos).size, 700);
});
test("cópia diária abre e tem os treinos; banco restaurado pede tudo de novo", async (t) => {
  const c = await comConta(t), pasta = fs.mkdtempSync(path.join(os.tmpdir(), "treino-")); t.after(() => fs.rmSync(pasta, { recursive: true, force: true }));
  await c.sinc([{ k: S1, v: V(1), r: 0 }]);
  for (let d = 1; d <= 9; d++) fs.writeFileSync(path.join(pasta, `contas-2020-01-0${d}.db`), "");
  const b = abrirBanco(copiarBanco(c.db, pasta)); assert.equal(b.prepare("SELECT valor FROM dados").get().valor, V(1)); b.close();
  assert.equal(fs.readdirSync(pasta).filter((f) => f.endsWith(".db")).length, 7);
  const z = await c.sinc([{ k: S1, v: V(9), r: 50 }], 99); assert.equal(z.zerar, true); assert.equal(z.itens[0].v, V(1));
});
