import { Chalk } from "chalk";
import readline from "readline";

let rl;
let entradaFechada = false;
let interrupcaoHandler;
const linhasPendentes = [];
const perguntasPendentes = [];
const chalk = new Chalk({ level: 1 });

export const cor = {
  titulo: chalk.bold.white,
  status: chalk.gray,
  bom: chalk.greenBright,
  ruim: chalk.redBright,
  rumo: chalk.blueBright,
  alerta: chalk.yellowBright,
  item: chalk.magentaBright,
  personagem: chalk.bold.yellowBright,
  jogador: chalk.bold.cyanBright,
  fala: chalk.whiteBright,
  opcao: chalk.magentaBright,
  frio: chalk.cyanBright,
  agua: chalk.blue,
  fogo: chalk.rgb(255, 95, 31),
  toxico: chalk.magentaBright,
};

const falantesConhecidos = new Set([
  "Voce",
  "Você",
  "Miles",
  "Caio",
  "Ananda",
  "Helena",
  "Clara",
  "Davi",
  "Bento",
  "Bob",
  "Ema",
  "Lara",
  "Augusto",
  "Central",
  "Resposta",
]);

export function logBom(texto) {
  console.log(cor.bom(texto));
}

export function logRuim(texto) {
  console.log(cor.ruim(texto));
}

export function logRumo(texto) {
  console.log(cor.rumo(texto));
}

export function logAlerta(texto) {
  console.log(cor.alerta(texto));
}

export function logFala(nome, texto) {
  const pintarNome = nome === "Voce" || nome === "Você" ? cor.jogador : cor.personagem;
  console.log(pintarNome(`${nome}: `) + cor.fala(texto));
}

export function destacarTexto(texto) {
  return texto
    .split("\n")
    .map((linhaTexto) => destacarLinha(linhaTexto))
    .join("\n");
}

function destacarLinha(linhaTexto) {
  if (/^([A-Z]|\d+) - /.test(linhaTexto)) return cor.opcao(linhaTexto);

  const falaDireta = linhaTexto.match(/^([A-Za-zÀ-ÿ ]{2,30}):\s*(.*)$/);
  if (falaDireta && falantesConhecidos.has(falaDireta[1])) {
    const [, nome, fala] = falaDireta;
    const pintarNome = nome === "Voce" || nome === "Você" ? cor.jogador : cor.personagem;
    return pintarNome(`${nome}: `) + cor.fala(fala);
  }

  return linhaTexto;
}

export function iniciarInterface() {
  rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  prepararEntrada();
  if (interrupcaoHandler) rl.on("SIGINT", interrupcaoHandler);
}

export function registrarInterrupcao(handler) {
  interrupcaoHandler = handler;
  if (rl) rl.on("SIGINT", interrupcaoHandler);
}

export async function perguntar(texto) {
  process.stdout.write(texto === "> " ? cor.opcao(texto) : texto);

  if (linhasPendentes.length > 0) {
    return linhasPendentes.shift().trim();
  }

  if (entradaFechada) return "";

  return (
    await new Promise((resolve) => {
      perguntasPendentes.push(resolve);
    })
  ).trim();
}

function prepararEntrada() {
  rl.on("line", (linhaEntrada) => {
    const proximaPergunta = perguntasPendentes.shift();
    if (proximaPergunta) {
      proximaPergunta(linhaEntrada);
    } else {
      linhasPendentes.push(linhaEntrada);
    }
  });

  rl.on("close", () => {
    entradaFechada = true;
    while (perguntasPendentes.length > 0) {
      perguntasPendentes.shift()("");
    }
  });
}

export function linha() {
  console.log(cor.status("=".repeat(54)));
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function encerrar() {
  if (rl) rl.close();
  process.exit(0);
}
