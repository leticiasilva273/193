import { estado } from "./state.js";
import { final, verificarDerrota } from "./endings.js";
import { cor, destacarTexto, logAlerta, logBom, logFala, logRuim, perguntar } from "./helpers.js";

const LIMITE_ALERTA_FRIO = 34.5;

export function tocarAlarme() {
  if (estado.alarmeTocado) return;

  estado.alarmeTocado = true;
  estado.tempo = 60;
  estado.movimentosParaCaminhao = 3;

  console.log("\n02h17.");
  console.log("O alarme corta a Estacao 07 como uma lamina.");
  logFala("Central", "Explosao no cruzeiro Santa Aurora, baia norte. Passageiros presos. Possivel vazamento ainda nao identificado.");
  logFala("Helena", '"Todo mundo equipado. Tres movimentos para estar dentro do caminhao."');
}

export function passarTempoEstacao() {
  if (!estado.alarmeTocado) {
    estado.tempo -= 1;
    if (estado.tempo <= 60) tocarAlarme();
    return;
  }

  estado.movimentosParaCaminhao -= 1;
  if (estado.movimentosParaCaminhao <= 0 && estado.salaAtual !== "Caminhao") {
    final("FINAL - ATRASO NA SAIDA", [
      "A equipe parte sem voce completamente pronta.",
      "Helena fica na porta do caminhao, dura como pedra.",
      '"Em resgate, atraso tambem mata."',
    ]);
  }
}

export function passarTempo(ambiente, custo = 1) {
  estado.tempo -= custo;

  if (estado.precisaAquecerForaDaAgua && ambiente) {
    if (ambiente === "agua") {
      estado.temperatura = 31.5;
      logRuim("Voce arriscou frio demais e voltou para a agua. O choque termico toma seus musculos.");
      final("FINAL - HIPOTERMIA", [
        "A agua gelada fecha em volta do corpo como vidro.",
        "Voce tenta respirar, mas o frio chega antes do ar.",
        "O Santa Aurora continua chamando por socorro enquanto seus dedos param de obedecer.",
      ]);
      return;
    } else {
      estado.temperatura += 0.6;
      estado.precisaAquecerForaDaAgua = false;
      estado.alertaTemperaturaBaixa = false;
      logBom("Fora da agua, seu corpo recupera um pouco de calor antes de seguir.");
    }
  }

  if (estado.tempo === 25) {
    logFala("Helena", "Reforcos ainda longe. Nao deixem o navio decidir por voces.");
  }

  if (estado.tempo === 10) {
    console.log("\nUma explosao distante atravessa o casco. O Santa Aurora geme inteiro.");
    estado.trauma += 1;
  }

  if (ambiente === "frio") {
    estado.temperatura -= 0.2 * custo;
    console.log(cor.frio("O frio atravessa a protecao e morde os ossos."));
  }

  if (ambiente === "agua") {
    estado.temperatura -= 0.7 * custo;
    console.log(cor.agua("A agua gelada rouba calor do seu corpo."));
  }

  if (ambiente === "fogo") {
    estado.temperatura += 0.5 * custo;
    console.log(cor.fogo("O calor pressiona o rosto como uma parede."));
  }

  if (ambiente === "metanol") {
    estado.temperatura += 0.7 * custo;
    estado.ferimentos += estado.aprendeuMetanol && estado.eraAtivado ? 0 : 1;
    console.log(cor.toxico("O ar parece limpo demais. O cheiro doce denuncia o metanol."));
  }

  if (ambiente === "fumaca") {
    estado.temperatura += 0.2 * custo;
    if (estado.eraAtivado) {
      logBom("O ERA segura a fumaca do lado de fora.");
    } else {
      estado.oxigenio -= 7 * custo;
      logRuim("A fumaca entra na garganta e rouba oxigenio.");
    }
  }

  if (estado.bobMachucado && Math.random() < 0.4) {
    estado.confianca -= 1;
    estado.trauma += 1;
    logRuim("Um sobrevivente te encara com nojo. A historia de Bob correu pelo navio.");
  }

  verificarDerrota();
}

export async function verificarAlertaTemperaturaBaixa() {
  if (estado.finalUsado) return;
  if (estado.precisaAquecerForaDaAgua) return;
  if (estado.temperatura > LIMITE_ALERTA_FRIO || estado.temperatura <= 32) return;

  estado.alertaTemperaturaBaixa = true;
  logAlerta("\nALERTA DE TEMPERATURA BAIXA");
  console.log(cor.frio("Sua temperatura caiu para " + estado.temperatura.toFixed(1) + " C."));
  console.log("Voce precisa decidir antes que o frio comece a mandar no seu corpo.");
  console.log(destacarTexto("1 - Usar Manta termica agora\n2 - Arriscar e seguir mais um movimento"));

  const escolha = await perguntar("> ");
  if (escolha === "1") {
    if (!estado.inventario["Manta termica"]) {
      logRuim("Voce nao tem uma manta termica disponivel.");
      estado.precisaAquecerForaDaAgua = true;
      return;
    }

    estado.temperatura += 1.5;
    estado.tempo -= 2;
    estado.alertaTemperaturaBaixa = false;
    estado.precisaAquecerForaDaAgua = false;
    logBom("Voce usa a manta termica. O calor volta devagar para os dedos.");
    verificarDerrota();
    return;
  }

  estado.precisaAquecerForaDaAgua = true;
  logAlerta("Voce decide arriscar. O proximo movimento precisa ser para um ambiente sem agua para se aquecer.");
}
