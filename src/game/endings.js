import { finaisDerrota } from "../data/endingsData.js";
import { estado } from "./state.js";
import { cor, encerrar, linha } from "./helpers.js";
import { apagarSave } from "./save.js";

export function statusMental() {
  if (estado.trauma >= 12) return "Extremo";
  if (estado.trauma >= 8) return "Alto";
  if (estado.trauma >= 4) return "Medio";
  return "Controlado";
}

export function relatorioFinal(titulo) {
  linha();
  console.log(corFinal(titulo)(titulo));
  linha();
  console.log(cor.bom("Vitimas salvas: " + estado.vitimasSalvas));
  console.log(cor.ruim("Vitimas mortas confirmadas: " + estado.vitimasMortas));
  console.log(cor.rumo("Pistas coletadas: " + estado.pistas.length + "/5"));
  console.log("Moral: " + estado.moral);
  console.log("Confianca dos sobreviventes: " + estado.confianca);
  console.log(cor.alerta("Trauma: " + statusMental()));
  console.log(cor.frio("Temperatura final: " + estado.temperatura.toFixed(1) + " C"));
  console.log(cor.agua("Oxigenacao final: " + estado.oxigenio + "%"));
  linha();
}

export function corFinal(titulo) {
  if (titulo.includes("HEROI") || titulo.includes("TODOS OS NOMES")) return cor.bom.bold;
  if (titulo.includes("SOBREVIVENTE") && !titulo.includes("CULPADO")) return cor.bom;
  if (titulo.includes("MARTIR")) return cor.alerta.bold;
  if (titulo.includes("CULPADO")) return cor.alerta;
  return cor.ruim.bold;
}

export function final(titulo, textos) {
  if (estado.finalUsado) return;
  estado.finalUsado = true;
  apagarSave();
  console.log("");
  const pintar = corFinal(titulo);
  [...textos, ...epilogoFinal(titulo)].forEach((texto) => console.log(pintar(texto)));
  relatorioFinal(titulo);
  encerrar();
}

function epilogoFinal(titulo) {
  if (titulo.includes("HEROI") || titulo.includes("TODOS OS NOMES")) return epilogoCasaBom();
  if (titulo.includes("TRAIDOR")) return epilogoTraidor();
  if (titulo.includes("MARTIR") || titulo.includes("SUFOCAMENTO") || titulo.includes("HIPOTERMIA") || titulo.includes("FOGO INVISIVEL") || titulo.includes("O NAVIO VENCEU")) {
    return epilogoMorte();
  }
  if (titulo.includes("ATRASO") || titulo.includes("CULPADO") || titulo.includes("RETIRADA") || titulo.includes("COVARDE")) {
    return epilogoFalha();
  }
  if (titulo.includes("SOBREVIVENTE")) return epilogoSobrevivente();
  return [];
}

function dadosConjuge() {
  if (estado.conjuge === "esposo") {
    return {
      artigo: "o",
      possessivo: "seu",
      nome: "esposo",
      doDa: "do seu esposo",
      eleEla: "ele",
      acordado: "acordado",
      cansado: "cansado",
      descricao:
        "Ele esta de camiseta clara amassada, olhos cansados de quem passou a noite acordado e cabelo escuro despenteado pela preocupacao.",
    };
  }

  return {
    artigo: "a",
    possessivo: "sua",
    nome: "esposa",
    doDa: "da sua esposa",
    eleEla: "ela",
    acordado: "acordada",
    cansado: "cansada",
    descricao:
      "Ela esta de moletom claro, olhos cansados de quem passou a noite acordada e cabelo preso de qualquer jeito, bonito justamente por parecer casa.",
  };
}

function epilogoCasa() {
  const pessoa = dadosConjuge();
  return [
    "",
    "Na manha seguinte, voce finalmente volta para casa.",
    "A roupa ainda tem cheiro de fuligem, o cabelo guarda sal da baia e seus ombros parecem carregar o peso inteiro do Santa Aurora.",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} abre a porta antes que voce consiga procurar a chave. ${pessoa.descricao}`,
    `Por um segundo, ${pessoa.eleEla} nao diz nada. So encosta a testa na sua e segura seu rosto com as duas maos, como se precisasse confirmar que voce voltou inteiro.`,
    "Voce entra meio abatido, quase sem forca para sorrir. Entao ouve um miado fino vindo da sala.",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} conta que encontrou um gato filhote na rua enquanto esperava noticias. Pequeno, laranjinha, bravo com o mundo e lindo de um jeito impossivel.`,
    "Chico, seu gato velho, observa tudo do sofa com a dignidade ofendida de quem nao pediu um irmao novo.",
    "Quando o filhote tropeca na sua bota suja de fuligem, voce ri pela primeira vez desde a explosao.",
    `Agora sua familia e feita de voce, ${pessoa.doDa}, do velho Chico e de Fred, o filhote laranjinha que chegou como se tambem tivesse sido resgatado.`,
  ];
}

function epilogoCasaBom() {
  return epilogoCasa();
}

function epilogoFalha() {
  const pessoa = dadosConjuge();
  return [
    "",
    "Na manha seguinte, voce volta para casa mais abatido do que saiu.",
    "Nao ha aplauso, nem reportagem, nem frase bonita que consiga limpar o cheiro de fuligem da roupa.",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} abre a porta devagar. ${pessoa.descricao}`,
    `Quando ve seu rosto, ${pessoa.eleEla} esquece a raiva e te puxa para dentro.`,
    `Voce tenta explicar, mas a voz quebra antes. ${pessoa.eleEla[0].toUpperCase() + pessoa.eleEla.slice(1)} so repete que voce voltou, que ainda ha casa, que uma noite ruim nao precisa ser o fim de tudo.`,
    "Chico passa entre suas pernas, desconfiado do cheiro de fumaca. De algum canto da sala, um miado pequeno responde.",
    "Fred, o filhote laranjinha encontrado naquela madrugada, ainda nao entende culpa. Ele sobe torto na sua bota e te obriga a sentar.",
    "Pela primeira vez desde o Santa Aurora, voce chora sem tentar esconder.",
  ];
}

function epilogoSobrevivente() {
  const pessoa = dadosConjuge();
  return [
    "",
    "Na manha seguinte, voce volta para casa vivo, mas nao inteiro.",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} te espera na porta, ${pessoa.cansado}, com os olhos vermelhos e as maos tremendo.`,
    `${pessoa.eleEla[0].toUpperCase() + pessoa.eleEla.slice(1)} nao pergunta nada primeiro. So te abraca com cuidado, como se ate o carinho pudesse doer.`,
    "La dentro, Chico dorme no sofa e Fred, um filhote laranjinha recem-achado na rua, brinca com o cadarco da sua bota.",
    "Voce ainda nao sabe como contar tudo. Mas, por alguns minutos, deixa a casa segurar o peso que o navio deixou em voce.",
  ];
}

function epilogoMorte() {
  const pessoa = dadosConjuge();
  return [
    "",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} fica acordad${pessoa.nome === "esposo" ? "o" : "a"} ate a manha, sentado perto da porta, com Chico no sofa e um filhote laranjinha dormindo dentro de uma caixa com uma toalha velha.`,
    "O filhote tinha sido encontrado na rua durante a madrugada. Ia se chamar Fred. Era uma noticia pequena e bonita esperando voce voltar.",
    "Mas voce nunca volta.",
    `Quando a Estacao 07 chega com a noticia, ${pessoa.eleEla} entende antes de qualquer palavra. O mundo fica quieto demais, como se a casa inteira prendesse a respiracao junto.`,
    "Chico continua olhando para a porta por dias. Fred cresce ouvindo seu nome em historias contadas baixinho.",
  ];
}

function epilogoTraidor() {
  const pessoa = dadosConjuge();
  return [
    "",
    "Quando voce tenta voltar para casa, a porta nao abre de imediato.",
    `${pessoa.possessivo[0].toUpperCase() + pessoa.possessivo.slice(1)} ${pessoa.nome} aparece do outro lado com os olhos vermelhos, nao de sono, mas de vergonha e furia.`,
    `"Eu vi as entrevistas", ${pessoa.eleEla} diz. "Eu ouvi o que fizeram. Eu ouvi o que voce deixou acontecer."`,
    `Chico passa atras das pernas ${pessoa.doDa.replace("do seu ", "do ").replace("da sua ", "da ")}, inquieto. Perto do sofa, Fred, o filhote laranjinha encontrado naquela noite, mia sem entender por que a casa ficou tao fria.`,
    `${pessoa.eleEla[0].toUpperCase() + pessoa.eleEla.slice(1)} nao deixa voce entrar. Naquela manha, o casamento termina na soleira da porta.`,
  ];
}

export function verificarDerrota() {
  estado.oxigenio = Math.max(0, Math.min(100, estado.oxigenio));
  estado.temperatura = Number(estado.temperatura.toFixed(1));

  if (estado.tempo <= 0) final(finaisDerrota.tempo.titulo, finaisDerrota.tempo.textos);
  if (estado.oxigenio <= 0) final(finaisDerrota.sufocamento.titulo, finaisDerrota.sufocamento.textos);
  if (estado.temperatura <= 32) final(finaisDerrota.hipotermia.titulo, finaisDerrota.hipotermia.textos);
  if (estado.temperatura >= 41 || estado.ferimentos >= 6) {
    final(finaisDerrota.fogoInvisivel.titulo, finaisDerrota.fogoInvisivel.textos);
  }
}

export function resolverFinalDeEscape(voltouUmaUltimaVez = false) {
  const pistas = estado.pistas.length;

  if (estado.bobMachucado && estado.vitimasSalvas <= 4) {
    final("FINAL 5 - TRAIDOR", [
      "Voce sobrevive, mas os sobreviventes contam o que viram.",
      "Miles nao consegue olhar para voce.",
      "Bob nunca e encontrado.",
    ]);
  }

  if (pistas >= 4 && estado.vitimasSalvas >= 10 && estado.radioUsado) {
    final("FINAL 2 - TODOS OS NOMES", [
      "A empresa tenta chamar tudo de acidente.",
      "Mas voce trouxe registros, vozes, nomes e verdade.",
      "No relatorio final, as vitimas nao viram numeros.",
    ]);
  }

  if (estado.vitimasSalvas >= 10 && estado.fogoControlado && estado.radioUsado && !estado.bobMachucado) {
    final("FINAL 1 - HEROI DE CINZAS", [
      "Voce salva muitos, controla o tanque e sai vivo.",
      "Chamam voce de heroi no hospital.",
      "Bento pergunta se todo mundo saiu. A resposta fica presa na garganta.",
    ]);
  }

  if (estado.bobComVoce && !estado.emaSalva && estado.emaEncontrada) {
    final("FINAL 8 - O CAO VOLTOU SOZINHO", [
      "Bob aparece no cais, molhado e tremendo.",
      "Na boca, um pedaco do casaco de Ema.",
      "Ninguem precisa explicar.",
    ]);
  }

  if (estado.vitimasSalvas <= 4) {
    final("FINAL 4 - SOBREVIVENTE CULPADO", [
      "Voce volta para a Estacao 07.",
      "O aquecedor esta ligado. O cafe continua ruim.",
      "Sat sobe no seu colo, mas suas maos ainda sentem fuligem, oleo e sangue.",
    ]);
  }

  if (voltouUmaUltimaVez && estado.tempo <= 5) {
    final("FINAL 3 - MARTIR", [
      "Sua ultima volta salva alguem que nunca saberia seu nome.",
      "A saida some atras do calor.",
      "O radio chama. Voce nao responde.",
    ]);
  }

  final("FINAL - SOBREVIVENTE", [
    "Voce escapa do Santa Aurora.",
    "Nem tudo foi salvo. Nem tudo foi perdido.",
    "A baia nao devolve tudo, mas devolveu voce.",
  ]);
}
