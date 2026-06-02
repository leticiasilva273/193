import { ajudantesRadio } from "../data/npcs.js";
import { pistasPossiveis } from "../data/clues.js";
import { estado } from "./state.js";
import { logBom, logFala, logRumo, perguntar } from "./helpers.js";
import { escolherItem } from "./inventory.js";
import { passarTempo, passarTempoEstacao } from "./time.js";

export function adicionarPista(id) {
  if (!estado.pistas.includes(id)) {
    estado.pistas.push(id);
    logRumo("\nPista coletada: " + pistasPossiveis[id]);
  }
}

export function fazerPromessa(alvo, texto) {
  estado.moral += 1;
  estado.confianca += 1;
  logRumo(`Palavra dada para ${alvo}: ${texto}`);
}

export function salvar(qtd, texto) {
  estado.vitimasSalvas += qtd;
  estado.moral += 1;
  estado.confianca += 1;
  logBom(texto);
}

export async function escolherPromessa(alvo, promessaTexto) {
  console.log("\nA vitima pergunta se voce vai voltar.");
  console.log("1 - Eu prometo.");
  console.log("2 - Eu vou tentar.");
  console.log("3 - Nao posso prometer.");
  console.log("4 - Fique quieto e economize ar.");
  const escolha = await perguntar("> ");

  if (escolha === "1") {
    fazerPromessa(alvo, promessaTexto);
    console.log("A palavra sai antes do medo: eu prometo.");
  } else if (escolha === "2") {
    estado.confianca += 1;
    console.log("A honestidade doi, mas mantem a vitima com voce.");
  } else if (escolha === "3") {
    estado.moral += 1;
    console.log("A verdade pesa. Ainda assim, ela e limpa.");
  } else {
    estado.confianca -= 1;
    estado.trauma += 1;
    console.log("A ordem funciona, mas deixa alguma coisa mais fria que a agua.");
  }
}

export function escolherAjudante() {
  return ajudantesRadio[Math.floor(Math.random() * ajudantesRadio.length)];
}

export async function pedirAjudaRadio() {
  if (estado.ajudaRadioUsada) {
    console.log("Ja foi feito um chamado de emergencia. Ninguem mais pode sair da estacao agora.");
    return;
  }

  if (estado.salaAtual === "Estacao07") {
    logFala("Helena", "'Voce esta em seguranca aqui. Nao vou desfalcar a estacao sem motivo.'");
    return;
  }

  estado.ajudaRadioUsada = true;
  estado.tempo -= 10;
  logFala("Voce", "'Estacao 07, preciso de backup imediato. Condicao critica.'");
  logFala("Helena", "'Reforco saindo agora. Pode contar conosco.'");
  passarTempo("frio");

  const npcAjuda = escolherAjudante();
  console.log(`\n${npcAjuda.nome} chega correndo atraves da fumaca!`);
  logFala(npcAjuda.nome, npcAjuda.fala);
  console.log(`\n${npcAjuda.efeito}`);

  if (npcAjuda.nome === "Miles") {
    estado.milesVinculo += 2;
    estado.vitimasSalvas += 1;
  }
}

export async function vestirTrajeResgate() {
  if (!estado.alarmeTocado) {
    console.log("O traje esta no armario, mas ainda nao ha ocorrencia aberta.");
    passarTempoEstacao();
    return;
  }

  if (estado.trajeVestido) {
    console.log("Voce ja esta com o traje de resgate completo.");
    return;
  }

  console.log("\nVESTIR TRAJE DE RESGATE");
  console.log("Escolha a ordem correta. Digite um numero por etapa.");
  console.log("1 - Capacete");
  console.log("2 - Roupa termica");
  console.log("3 - Luvas de resgate");
  console.log("4 - Mascara do ERA");
  console.log("5 - Botas e calca impermeavel");
  console.log("6 - Colete salva-vidas e arnes");
  console.log("7 - Cilindro do ERA");

  const ordemCorreta = ["2", "5", "6", "7", "4", "1", "3"];
  const nomesEtapas = [
    "roupa termica",
    "botas e calca impermeavel",
    "colete salva-vidas e arnes",
    "cilindro do ERA",
    "mascara do ERA",
    "capacete",
    "luvas de resgate",
  ];

  for (let i = 0; i < ordemCorreta.length; i++) {
    const escolha = await perguntar("Etapa " + (i + 1) + ": ");
    if (escolha !== ordemCorreta[i]) {
      estado.confianca -= 1;
      estado.trauma += 1;
      passarTempoEstacao();
      logFala("Helena", '"Nao. De novo. Primeiro o protocolo, depois a pressa."');
      console.log("Voce errou na etapa em que deveria vestir: " + nomesEtapas[i] + ".");
      return;
    }
  }

  estado.trajeVestido = true;
  estado.eraAtivado = true;
  estado.eraConferido = true;
  estado.moral += 1;
  console.log("\nO traje fecha no corpo como uma segunda pele pesada.");
  console.log("Helena confere sua mascara e bate duas vezes no seu ombro.");
  passarTempoEstacao();
}

export async function chamarReforcosDaSaida() {
  passarTempo("frio");
  const item = await escolherItem();
  if (item === "Radio maritimo") {
    estado.radioUsado = true;
    logFala("Central", '"Reforcos a caminho. Aguentem firme."');
  } else {
    console.log("Isso nao chama reforcos.");
  }
}
