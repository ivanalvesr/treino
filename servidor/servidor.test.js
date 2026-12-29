import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { criarServidor, lerConfig } from "./index.js";

const ex = (nome, extra) => ({ nome, grupo: "Peito", series: 3, reps: "6–10", rir: "2", opcional: false, dor: "", carga: 60, podeSubir: false, passo: 5, opcoes: ["Flexão de braço"], historico: [], ...extra });
const pedido = (extra) => ({ hoje: "2026-12-25", semLiberacao: false, anamnese: [], treinos: [{ id: "A1", dia: "Segunda", exercicios: [ex("Pode", { podeSubir: true }), ex("Não pode"), ex("Dor", { dor: "forte" }), ex("Sem histórico", { carga: null })] }], ...extra });
const carga = (exercicio, kg, reps = 6) => ({ treino: "A1", exercicio, carga: kg, reps, motivo: "m" });
const base = { resumo: "ok", trocas: [], cargas: [], suplementos: [], dicas: [] };

let resposta = base, stop = "end_turn", status = 200, recebido;
const api = http.createServer((q, s) => {
  let b = ""; q.on("data", (d) => (b += d)).on("end", () => {
    recebido = { url: q.url, beta: q.headers["anthropic-beta"], corpo: JSON.parse(b) };
    s.writeHead(status, { "content-type": "application/json" });
    s.end(JSON.stringify(status === 200
      ? { id: "msg_1", type: "message", role: "assistant", model: "m", content: stop === "refusal" ? [] : [{ type: "text", text: JSON.stringify(resposta) }], stop_reason: stop, usage: { input_tokens: 1, output_tokens: 1 } }
      : { type: "error", error: { type: "api_error", message: "x" } }));
  });
});
const ouvir = (s) => new Promise((r) => s.listen(0, "127.0.0.1", () => r(`http://127.0.0.1:${s.address().port}`)));
const CODIGO = "codigo-de-teste-1", ORIGEM = "https://app.test";
let url, srv;
const usoArq = path.join(os.tmpdir(), `treino-uso-${process.pid}.json`);
async function subir(limite = 50, zerar = true, exame = null, contas = "") {
  srv?.close(); if (zerar) fs.rmSync(usoArq, { force: true });
  const cfg = lerConfig({ TREINO_CODIGOS: CODIGO, TREINO_ORIGENS: ORIGEM, TREINO_LIMITE_CODIGO: limite, TREINO_LIMITE_TOTAL: 99, TREINO_USO: usoArq });
  cfg.exame = exame; cfg.contas = contas;
  srv = criarServidor(cfg, new Anthropic({ apiKey: "teste", baseURL: apiUrl, maxRetries: 0 }));
  url = await ouvir(srv);
}
const chamar = (corpo = pedido(), h = {}) => fetch(url + "/analise", { method: "POST", headers: { origin: ORIGEM, authorization: "Bearer " + CODIGO, "content-type": "application/json", ...h }, body: JSON.stringify(corpo) });
let apiUrl;
test.before(async () => { apiUrl = await ouvir(api); await subir(); });
test.beforeEach(() => { resposta = base; stop = "end_turn"; status = 200; });
test.after(() => { srv.close(); api.close(); fs.rmSync(usoArq, { force: true }); });

test("chama a API com o modelo, o formato e o fallback certos", async () => {
  const r = await chamar();
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("access-control-allow-origin"), ORIGEM);
  assert.equal(recebido.corpo.model, "claude-opus-5-6");
  assert.equal(recebido.corpo.fallbacks, "default");
  assert.equal(recebido.corpo.output_config.format.type, "json_schema");
  assert.match(recebido.beta, /server-side-fallback/);
});
test("só passa carga dentro das regras", async () => {
  resposta = { ...base, cargas: [carga("Pode", 65), carga("Não pode", 62), carga("Dor", 50), carga("Sem histórico", 20), carga("Inventado", 10)] };
  assert.deepEqual((await (await chamar()).json()).cargas.map((c) => c.exercicio), ["Pode"]);
  resposta = { ...base, cargas: [carga("Pode", 70), carga("Não pode", 55), carga("Não pode", 50)] };
  assert.deepEqual((await (await chamar()).json()).cargas.map((c) => [c.exercicio, c.carga]), [["Não pode", 55]]);
  resposta = { ...base, cargas: [carga("Pode", 65), carga("Não pode", 55, 30)] };
  assert.equal((await (await chamar(pedido({ semLiberacao: true }))).json()).cargas.length, 0);
});
test("troca só por opção oferecida e sem repetir no treino", async () => {
  const t = (exercicio, novo) => ({ treino: "A1", exercicio, novo, motivo: "m" });
  resposta = { ...base, trocas: [t("Pode", "Exercício inventado"), t("Dor", "Flexão de braço"), t("Não pode", "Flexão de braço")], cargas: [carga("Pode", 65)] };
  const j = await (await chamar()).json();
  assert.deepEqual(j.trocas.map((x) => x.exercicio), ["Dor"]);
  assert.equal(j.cargas.length, 1);
});
test("suplemento: só o que a pessoa toma e nunca com dose escrita pela IA", async () => {
  const t = (item, texto) => ({ item, texto });
  const suplementos = { proteinaMeta: 130, proteinaComida: 90, itens: [{ item: "creatina", quantidade: "3 g por dia", diasFeitos14: 5 }, { item: "whey", quantidade: "1 medida", diasFeitos14: null }] };
  resposta = { ...base, resumo: "Bom ritmo. Tome 10 g de creatina. Você levanta 60 kg.", dicas: ["Tome duas doses de whey.", "Durma bem."],
    suplementos: [t("creatina", "Deixe o pote perto do café. Pode subir para 10g."), t("creatina", "De novo."), t("whey", "Use meia medida."), t("pre", "Tome antes do treino.")] };
  const j = await (await chamar(pedido({ suplementos }))).json();
  assert.deepEqual(j.suplementos, [t("creatina", "Deixe o pote perto do café.")]);
  assert.equal(j.resumo, "Bom ritmo. Você levanta 60 kg.");
  assert.deepEqual(j.dicas, ["Durma bem."]);
  assert.deepEqual((await (await chamar(pedido({ suplementos: null }))).json()).suplementos, []);
});
test("recusa código, origem e corpo errados sem chamar a API", async () => {
  recebido = null;
  assert.equal((await chamar(pedido(), { authorization: "Bearer errado" })).status, 401);
  assert.equal((await chamar(pedido(), { origin: "https://outro.test" })).status, 403);
  assert.equal((await chamar({ ...pedido(), nome: "Fulano" })).status, 400);
  assert.equal((await chamar({ x: "a".repeat(90_000) })).status, 413);
  assert.equal(recebido, null);
});
test("recusa do modelo e falha da API viram aviso, não sugestão", async () => {
  stop = "refusal"; assert.equal((await chamar()).status, 502);
  stop = "end_turn"; status = 500; assert.equal((await chamar()).status, 502);
});
test("limite diário vale mesmo depois de reiniciar; falha da API não conta", async () => {
  await subir(2);
  status = 500; await chamar(); status = 200;
  assert.equal((await chamar()).status, 200);
  await subir(2, false);
  assert.equal((await chamar()).status, 200);
  assert.equal((await chamar()).status, 429);
});
const exameLido = { ehExame: true, data: "2026-12-28", peso: 116.3, gordura: 31.5, gordurakg: 36.6, musculo: 45.6, agua: 58.5, proteina: 15.8, minerais: 5.4, visceral: 15, tmb: 2092, pontos: 72 };
test("exame: envia o PDF, confere os números e respeita a falta de chave", async () => {
  const PDF = "data:application/pdf;base64,JVBERi0=";
  const pedir = (arquivo, h = {}) => fetch(url + "/exame", { method: "POST", headers: { origin: ORIGEM, authorization: "Bearer " + CODIGO, ...h }, body: JSON.stringify({ arquivo }) });
  await subir();
  assert.equal((await (await fetch(url + "/saude")).json()).exame, false);
  assert.equal((await pedir(PDF)).status, 404);

  let lido = exameLido, st = 200, corpo;
  const openai = http.createServer((q, s) => { let b = ""; q.on("data", (d) => (b += d)).on("end", () => { corpo = JSON.parse(b); s.writeHead(st); s.end(JSON.stringify({ status: "completed", output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text: JSON.stringify(lido) }] }] })); }); });
  const endereco = await ouvir(openai);
  await subir(50, true, { chave: "teste", modelo: "gpt-teste", endereco });
  assert.equal((await (await fetch(url + "/saude")).json()).exame, true);
  const { ehExame, data, ...valores } = exameLido;
  assert.deepEqual(await (await pedir(PDF)).json(), { data, valores });
  assert.equal(corpo.store, false);
  assert.equal(corpo.input[0].content[0].file_data, PDF);
  await pedir("data:image/jpeg;base64,AAAA");
  assert.equal(corpo.input[0].content[0].type, "input_image");

  lido = { ...exameLido, data: "2026-02-31", peso: 900, gordura: null };                 /* fora da faixa ou ausente não passa */
  const j = await (await pedir(PDF)).json();
  assert.equal(j.data, null); assert.equal("peso" in j.valores, false); assert.equal("gordura" in j.valores, false);
  lido = { ...exameLido, gordurakg: 18.3 };                                               /* leu a faixa em vez do resultado */
  assert.equal("gordurakg" in (await (await pedir(PDF)).json()).valores, false);

  lido = { ...exameLido, ehExame: false }; assert.equal((await pedir(PDF)).status, 422);
  st = 500; assert.equal((await pedir(PDF)).status, 502);
  corpo = null;
  assert.equal((await pedir(PDF, { authorization: "Bearer errado" })).status, 401);
  assert.equal((await pedir("data:text/html;base64,AAAA")).status, 400);
  assert.equal(corpo, null);
  openai.close(); openai.closeAllConnections(); await subir();
});
test("mês: contas prontas para a IA, e nada de número inventado, dieta ou treino sem liberação", async () => {
  const mes = (extra) => ({ semLiberacao: false, anamnese: [{ p: "Objetivo", r: "Emagrecer" }], proteina: { meta: 175, comida: null }, focosAnteriores: [],
    exames: [{ d: "2026-11-30", v: { peso: 116, gordurakg: 34, musculo: 45.9 } }, { d: "2026-12-28", v: { peso: 116.3, gordurakg: 36.6, musculo: 45.6 } }],
    treinos: { dias: 28, previstosSemana: 4, sessoes: 9, series: 180, exercicios: [{ nome: "Leg press", grupo: "Pernas", de: 8 }] }, ...extra });
  const pedir = (corpo) => fetch(url + "/mes", { method: "POST", headers: { origin: ORIGEM, authorization: "Bearer " + CODIGO }, body: JSON.stringify(corpo) });
  const foco = (area, texto) => ({ area, titulo: "Foco", texto });
  resposta = { meta: "", resumo: "Sua gordura subiu 2,6 kg. Você vai perder 12 kg até março.", ligacoes: ["Você fez 9 de 16 treinos, e pode ser por isso.", "Isso é sinal de diabetes.", "A proteína está em 95 g. Chegar mais perto dela ajuda."],
    focos: [foco("comida", "Coma 1800 kcal por dia."), foco("comida", "Tome 30 g de whey."), foco("cardio", "Caminhe 20 a 40 minutos, 3 vezes por semana."), foco("descanso", "Durma mais cedo.")] };
  const j = await (await pedir(mes())).json();
  assert.equal(j.resumo, "Sua gordura subiu 2,6 kg.");
  assert.deepEqual(j.ligacoes, ["Você fez 9 de 16 treinos, e pode ser por isso."]);
  assert.deepEqual(j.focos.map((f) => f.area), ["cardio", "descanso"]);
  const dado = JSON.parse(recebido.corpo.messages[0].content);
  assert.equal(dado.treinos.sessoesPrevistas, 16);
  assert.deepEqual(dado.mudancas.map((m) => [m.diferenca, m.pequena]), [[0.3, true], [2.6, false], [-0.3, true]]);
  assert.deepEqual((await (await pedir(mes({ semLiberacao: true }))).json()).focos.map((f) => f.area), ["descanso"]);
  await pedir(mes({ exames: [mes().exames[1]] }));
  assert.equal("mudancas" in JSON.parse(recebido.corpo.messages[0].content), false);
  assert.equal((await pedir({ ...mes(), nome: "Fulano" })).status, 400);
  assert.equal((await pedir(mes({ exames: [] }))).status, 400);
});
test("mês: meta e cintura vão com a conclusão pronta, e a meta some sem liberação", async () => {
  await subir(20);
  const base = { semLiberacao: false, anamnese: [], proteina: null, focosAnteriores: [], exames: [{ d: "2026-12-28", v: { peso: 113.1 } }],
    treinos: { dias: 30, previstosSemana: 4, sessoes: 9, series: 180, exercicios: [] },
    cintura: { agora: 108.5, antes: 111, dias: 30 }, meta: { de: 116.3, para: 110.5, agora: 113.1, falta: 2.6, semanas: 6, ritmo: -0.53, situacao: "ok" } };
  const pedir = (extra) => fetch(url + "/mes", { method: "POST", headers: { origin: ORIGEM, authorization: "Bearer " + CODIGO }, body: JSON.stringify({ ...base, ...extra }) });
  resposta = { resumo: "Sua cintura diminuiu 2,5 cm.", ligacoes: [], focos: [], meta: "Faltam 2,6 kg para esta etapa. Você chega lá em 9 semanas. Seu peso ideal é 86 kg." };
  const j = await (await pedir()).json(), dado = () => JSON.parse(recebido.corpo.messages[0].content);
  assert.equal(j.resumo, "Sua cintura diminuiu 2,5 cm."); assert.equal(j.meta, "Faltam 2,6 kg para esta etapa.");
  assert.deepEqual(dado().cintura, { agoraCm: 108.5, antesCm: 111, diferencaCm: -2.5, diasEntreAsMedidas: 30, pequena: false });
  assert.equal(dado().meta.situacao, "perdendo peso no ritmo planejado"); assert.equal(dado().meta.variacaoKgPorSemana, -0.5);
  assert.equal((await (await pedir({ semLiberacao: true })).json()).meta, ""); assert.equal("meta" in dado(), false);
  assert.equal((await pedir({ meta: null, cintura: null })).status, 502);                /* número que o app não mandou */
  resposta = { ...resposta, resumo: "Este é o seu ponto de partida." };
  assert.equal((await (await pedir({ meta: null, cintura: { agora: 110, antes: null, dias: 0 } })).json()).meta, ""); assert.deepEqual(dado().cintura, { agoraCm: 110 });
  assert.equal((await pedir({ meta: undefined, cintura: undefined })).status, 200);          /* app ainda na versão anterior */
  assert.equal((await pedir({ meta: { ...base.meta, situacao: "x" } })).status, 400);
});
test("mês: cardio vai com a média da semana, e a meta some sem liberação", async () => {
  await subir(20);
  const base = { semLiberacao: false, anamnese: [], proteina: null, focosAnteriores: [], exames: [{ d: "2026-12-28", v: { peso: 113.1 } }],
    treinos: { dias: 28, previstosSemana: 4, sessoes: 9, series: 180, exercicios: [] }, cardio: { registros: 8, minutos: 120, meta: 45 } };
  const pedir = (extra) => fetch(url + "/mes", { method: "POST", headers: { origin: ORIGEM, authorization: "Bearer " + CODIGO }, body: JSON.stringify({ ...base, ...extra }) });
  const dado = () => JSON.parse(recebido.corpo.messages[0].content).cardio;
  resposta = { resumo: "Você somou 120 minutos de cardio.", ligacoes: [], focos: [{ area: "cardio", titulo: "Caminhar", texto: "Caminhe até somar 45 minutos na semana." }], meta: "" };
  const j = await (await pedir()).json();
  assert.equal(j.resumo, "Você somou 120 minutos de cardio."); assert.equal(j.focos.length, 1);
  assert.deepEqual(dado(), { registros: 8, minutosNoPeriodo: 120, minutosPorSemana: 30, metaPorSemanaMin: 45 });
  assert.equal((await (await pedir({ semLiberacao: true })).json()).focos.length, 0); assert.equal("metaPorSemanaMin" in dado(), false);
  resposta = { ...resposta, resumo: "Ponto de partida." };
  assert.equal((await pedir({ cardio: undefined })).status, 200); assert.equal(dado(), undefined);      /* app da versão anterior */
  assert.equal((await pedir({ cardio: { ...base.cardio, minutos: -1 } })).status, 400);
});
test("conta aberta entra sem código, com limite próprio e só pela origem do app", async () => {
  let visto;
  const contas = http.createServer((q, s) => { visto = q.headers.cookie; const ok = visto === "__Host-treino=bom"; s.writeHead(ok ? 200 : 401); s.end(JSON.stringify(ok ? { conta: { id: "u1" } } : { erro: "x" })); });
  const endereco = await ouvir(contas);
  await subir(1, true, null, endereco);
  const h = (cookie, extra) => ({ authorization: "", cookie, ...extra });
  assert.equal((await chamar(pedido(), h("outro=1; __Host-treino=bom"))).status, 200);
  assert.equal(visto, "__Host-treino=bom");
  assert.equal((await chamar(pedido(), h("__Host-treino=bom"))).status, 429);
  assert.equal((await chamar()).status, 200);                                        /* o código tem o limite dele */
  assert.equal((await chamar(pedido(), h("__Host-treino=ruim"))).status, 401);
  assert.equal((await chamar(pedido(), h(""))).status, 401);
  const semOrigem = await fetch(url + "/analise", { method: "POST", headers: { cookie: "__Host-treino=bom" }, body: JSON.stringify(pedido()) });
  assert.equal(semOrigem.status, 401);
  contas.close(); contas.closeAllConnections();
  assert.equal((await chamar(pedido(), h("__Host-treino=bom"))).status, 401);         /* contas fora do ar: não abre */
  await subir();
});
test("não sobe com código curto", () => { assert.throws(() => lerConfig({ TREINO_CODIGOS: "1234" })); });
