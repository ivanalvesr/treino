/* Servidor da IA do Treino: guarda a chave, confere o código de acesso e
   repassa a análise. Não grava nem registra as respostas de ninguém. */
import http from "node:http";
import fs from "node:fs";
import { createHash, timingSafeEqual } from "node:crypto";
import { pathToFileURL } from "node:url";
import Anthropic, { AnthropicError } from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Pedido, Resposta, SISTEMA, filtrar } from "./regras.js";
import { PedidoMes, RespostaMes, SISTEMA_MES, filtrarMes, prepararMes } from "./mes.js";
import { ErroOpenAI, LIMITE_EXAME, arquivoOk, lerExame } from "./exame.js";

const LIMITE_CORPO = 80_000;
const sha = (s) => createHash("sha256").update(s).digest();
class Recusa extends Error { constructor(status, msg) { super(msg); this.status = status; } }

export function lerConfig(env) {
  const codigos = (env.TREINO_CODIGOS || "").split(",").map((c) => c.trim()).filter(Boolean);
  if (!codigos.length || codigos.some((c) => c.length < 12)) throw new Error("Defina TREINO_CODIGOS com códigos de 12 caracteres ou mais.");
  return {
    codigos: codigos.map(sha),
    origens: (env.TREINO_ORIGENS || "https://ivanalvesr.github.io").split(",").map((o) => o.trim()),
    modelo: env.TREINO_MODELO || "claude-opus-5-6",
    porCodigo: +(env.TREINO_LIMITE_CODIGO || 5),
    total: +(env.TREINO_LIMITE_TOTAL || 30),
    arquivoUso: env.TREINO_USO || "uso.json",
    /* sem a chave da OpenAI, só a leitura do exame fica desligada */
    contas: env.TREINO_CONTAS || "",
    exame: env.OPENAI_API_KEY ? { chave: env.OPENAI_API_KEY, modelo: env.TREINO_MODELO_EXAME || "gpt-6-luna" } : null,
  };
}

/* quem está com a conta aberta entra sem código: o serviço de contas confere o cookie */
async function contaAberta(cfg, req) {
  const cookie = (req.headers.cookie || "").split(/;\s*/).find((c) => /^(__Host-)?treino=/.test(c));
  if (!cfg.contas || !cookie || !cfg.origens.includes(req.headers.origin)) return null;
  try {
    const r = await fetch(cfg.contas + "/api/conta/eu", { headers: { cookie }, signal: AbortSignal.timeout(5000) });
    const id = r.ok && (await r.json()).conta?.id;
    return id ? "c:" + id : null;
  } catch { console.error("Serviço de contas sem resposta."); return null; }
}

/* contagem do dia em arquivo: reiniciar o servidor não zera o limite de gasto */
function contador(arquivo) {
  const hoje = () => new Date().toISOString().slice(0, 10);
  let uso;
  try { uso = JSON.parse(fs.readFileSync(arquivo, "utf8")); } catch { uso = {}; }
  const doDia = () => (uso.d === hoje() ? uso : (uso = { d: hoje(), total: 0, por: {} }));
  const somar = (i, n) => { const u = doDia(); u.total = Math.max(0, u.total + n); u.por[i] = Math.max(0, (u.por[i] || 0) + n); fs.writeFileSync(arquivo, JSON.stringify(u)); };
  return { cabe: (i, c) => { const u = doDia(); return u.total < c.total && (u.por[i] || 0) < c.porCodigo; }, somar };
}

async function lerCorpo(req, limite) {
  const partes = []; let n = 0;
  for await (const p of req) { if ((n += p.length) > limite) throw new Recusa(413, "Pedido grande demais."); partes.push(p); }
  try { return JSON.parse(Buffer.concat(partes).toString("utf8")); } catch { throw new Recusa(400, "Pedido inválido."); }
}

async function lerPedido(req, forma) {
  const r = forma.safeParse(await lerCorpo(req, LIMITE_CORPO));
  if (!r.success) throw new Recusa(400, "Pedido inválido.");
  return r.data;
}

async function perguntar(cliente, modelo, nome, sistema, forma, dados) {
  const r = await cliente.beta.messages.parse({
    model: modelo,
    max_tokens: 16000,
    /* se o filtro de segurança recusar, a própria API tenta outro modelo */
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(forma) },
    system: sistema,
    messages: [{ role: "user", content: JSON.stringify(dados) }],
  });
  console.log(`${nome} stop=${r.stop_reason} entrada=${r.usage.input_tokens} saida=${r.usage.output_tokens}`);
  if (r.stop_reason !== "end_turn" || !r.parsed_output) throw new Recusa(502, "A IA não conseguiu responder agora. Tente de novo.");
  return r.parsed_output;
}
export const analisar = async (cliente, modelo, p) => filtrar(p, await perguntar(cliente, modelo, "analise", SISTEMA, Resposta, p));
export async function analisarMes(cliente, modelo, p) {
  const r = filtrarMes(p, await perguntar(cliente, modelo, "mes", SISTEMA_MES, RespostaMes, prepararMes(p)));
  if (!r.resumo) throw new Recusa(502, "A IA não conseguiu responder agora. Tente de novo.");
  return r;
}

export function criarServidor(cfg, cliente) {
  const uso = contador(cfg.arquivoUso);
  return http.createServer(async (req, res) => {
    const origem = req.headers.origin;
    const cab = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", vary: "Origin" };
    if (cfg.origens.includes(origem)) cab["access-control-allow-origin"] = origem;
    const responder = (status, obj) => { res.writeHead(status, cab); res.end(obj ? JSON.stringify(obj) : undefined); };
    try {
      if (req.method === "OPTIONS") {
        cab["access-control-allow-methods"] = "POST";
        cab["access-control-allow-headers"] = "content-type,authorization";
        return responder(204);
      }
      if (req.method === "GET" && req.url === "/saude") return responder(200, { ok: true, exame: !!cfg.exame, mes: true });
      const ehExame = req.url === "/exame" && !!cfg.exame, ehMes = req.url === "/mes";
      if (req.method !== "POST" || (req.url !== "/analise" && !ehExame && !ehMes)) throw new Recusa(404, "Não encontrado.");
      if (origem && !cfg.origens.includes(origem)) throw new Recusa(403, "Origem não permitida.");
      const dado = sha((req.headers.authorization || "").replace(/^Bearer /, ""));
      const n = cfg.codigos.findIndex((c) => timingSafeEqual(c, dado));
      const quem = n >= 0 ? n : await contaAberta(cfg, req);
      if (quem === null) throw new Recusa(401, "Abra a sua conta ou digite um código de acesso válido.");
      const pedido = ehExame ? (await lerCorpo(req, LIMITE_EXAME))?.arquivo : await lerPedido(req, ehMes ? PedidoMes : Pedido);
      if (ehExame && !arquivoOk(pedido)) throw new Recusa(400, "Envie o exame em PDF ou foto.");
      if (!uso.cabe(quem, cfg)) throw new Recusa(429, "O limite de análises de hoje acabou. Tente amanhã.");
      uso.somar(quem, 1);
      try {
        const r = ehExame ? await lerExame(cfg.exame, pedido) : await (ehMes ? analisarMes : analisar)(cliente, cfg.modelo, pedido);
        if (!r) throw new Recusa(422, "Não consegui ler um exame de bioimpedância neste arquivo. Tente o PDF ou uma foto mais nítida.");
        responder(200, r);
      }
      catch (e) { if (e instanceof Anthropic.APIError || e instanceof ErroOpenAI) uso.somar(quem, -1); throw e; }   /* a API recusou: não gastou */
    } catch (e) {
      if (e instanceof Recusa) return responder(e.status, { erro: e.message });
      if (e instanceof Anthropic.AuthenticationError) console.error("Chave da Anthropic ausente ou inválida.");
      else if (e instanceof Anthropic.RateLimitError) console.error("Limite da conta Anthropic atingido.");
      else if (e instanceof Anthropic.APIError) console.error(`Erro da API: ${e.status ?? "sem conexão"}`);
      else if (e instanceof ErroOpenAI) console.error([401, 403, 429].includes(e.status) ? `Conta da OpenAI precisa de atenção: ${e.status}` : e.message);
      else console.error(e instanceof AnthropicError ? "Resposta da IA fora do formato." : e.name);
      responder(502, { erro: "A IA está fora do ar agora. Seu treino não foi alterado." });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const cfg = lerConfig(process.env), porta = +(process.env.PORT || 8350);
  const cliente = new Anthropic({ timeout: 120_000, maxRetries: 1 });
  criarServidor(cfg, cliente).listen(porta, process.env.HOST || "127.0.0.1", () => console.log(`IA do Treino na porta ${porta}`));
}
