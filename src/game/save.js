import fs from "fs";
import path from "path";
import { estado } from "./state.js";
import { cor, encerrar, logAlerta, logBom, logRuim, perguntar } from "./helpers.js";

const PASTA_SAVE = path.join(process.cwd(), ".localstorage");
const ARQUIVO_SAVE = path.join(PASTA_SAVE, "193-mar-de-cinzas-run.json");

export function existeSave() {
  return fs.existsSync(ARQUIVO_SAVE);
}

export function salvarRun() {
  fs.mkdirSync(PASTA_SAVE, { recursive: true });
  fs.writeFileSync(
    ARQUIVO_SAVE,
    JSON.stringify(
      {
        salvoEm: new Date().toISOString(),
        estado,
      },
      null,
      2,
    ),
    "utf8",
  );
  logBom("Run salva localmente.");
  console.log(cor.status("Arquivo: " + ARQUIVO_SAVE));
}

export function carregarRun() {
  if (!existeSave()) return false;

  const dados = JSON.parse(fs.readFileSync(ARQUIVO_SAVE, "utf8"));
  Object.assign(estado, dados.estado);
  logBom("Run antiga carregada.");
  if (dados.salvoEm) console.log(cor.status("Salva em: " + dados.salvoEm));
  return true;
}

export function apagarSave() {
  if (existeSave()) fs.unlinkSync(ARQUIVO_SAVE);
}

export async function escolherInicioComSave() {
  if (!existeSave()) return false;

  logAlerta("\nExiste uma run salva localmente.");
  console.log("Carregar essa run antiga?");
  console.log(cor.opcao("1 - Carregar run salva"));
  console.log(cor.opcao("2 - Comecar nova run"));
  const escolha = await perguntar("> ");

  if (escolha === "1") return carregarRun();

  logAlerta("Comecar nova run pode sobrescrever o save atual quando voce salvar de novo.");
  const confirmar = await perguntar("Tem certeza que quer comecar uma nova run? S/N\n> ");
  if (confirmar.toUpperCase() !== "S") return escolherInicioComSave();
  return false;
}

export async function tratarComandoGlobal(comando) {
  if (comando === "SALVAR") {
    logAlerta("Salvar vai gravar seu andamento atual por cima da run salva anterior.");
    const confirmar = await perguntar("Quer salvar agora? S/N\n> ");
    if (confirmar.toUpperCase() === "S") salvarRun();
    else console.log("Save cancelado.");
    return true;
  }

  if (comando === "PAUSAR") {
    logAlerta("Pausar encerra o jogo agora. Para continuar depois, voce precisa salvar.");
    const salvar = await perguntar("Quer salvar antes de pausar? S/N\n> ");
    if (salvar.toUpperCase() === "S") salvarRun();
    else {
      logAlerta("Voce escolheu pausar sem salvar.");
      const confirmar = await perguntar("Tem certeza? O progresso depois do ultimo save sera perdido. S/N\n> ");
      if (confirmar.toUpperCase() !== "S") return true;
    }

    console.log("Run pausada. Voce pode abrir o jogo depois e carregar o save, se salvou.");
    encerrar();
    return true;
  }

  if (comando === "FECHAR") {
    logRuim("Fechar sem salvar pode perder todo progresso nao salvo.");
    const confirmar = await perguntar("Tem certeza que quer fechar sem salvar? S/N\n> ");
    if (confirmar.toUpperCase() !== "S") return true;

    const confirmarDeNovo = await perguntar("Ultimo aviso: fechar agora nao salva a run. Digite FECHAR para confirmar.\n> ");
    if (confirmarDeNovo.toUpperCase() === "FECHAR") encerrar();
    else console.log("Fechamento cancelado.");
    return true;
  }

  if (comando === "FINALIZAR") {
    logRuim("Finalizar a run apaga o save local.");
    const confirmar = await perguntar("Tem certeza que quer finalizar esta run? S/N\n> ");
    if (confirmar.toUpperCase() !== "S") return true;

    const confirmarDeNovo = await perguntar("Digite FINALIZAR para apagar a run salva e encerrar.\n> ");
    if (confirmarDeNovo.toUpperCase() === "FINALIZAR") {
      apagarSave();
      console.log("Run finalizada. Ao abrir o jogo de novo, nao havera run antiga para carregar.");
      encerrar();
    } else {
      console.log("Finalizacao cancelada.");
    }
    return true;
  }

  return false;
}
