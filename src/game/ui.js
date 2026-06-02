import { estado } from "./state.js";
import { cor, linha, perguntar } from "./helpers.js";
import { statusMental } from "./endings.js";

export function mostrarStatus(salas) {
  linha();
  console.log(cor.titulo("Local: " + salas[estado.salaAtual].nome));
  if (estado.salaAtual === "Estacao07" && !estado.alarmeTocado) {
    console.log(cor.status("Rotina da estacao: " + estado.tempo + " | Alarme previsto ao chegar em 60"));
  } else if (estado.salaAtual === "Estacao07" && estado.alarmeTocado) {
    console.log(cor.alerta("Tempo: " + estado.tempo + " | Movimentos para entrar no caminhao: " + estado.movimentosParaCaminhao));
  } else {
    console.log(
      cor.status(
        "Tempo: " +
          estado.tempo +
          " | Oxigenio: " +
          estado.oxigenio +
          "% | Temperatura: " +
          estado.temperatura.toFixed(1) +
          " C",
      ),
    );
  }
  console.log(
    cor.bom("Vitimas salvas: " + estado.vitimasSalvas) +
      cor.status(" | Moral: " + estado.moral) +
      cor.rumo(" | Confianca: " + estado.confianca) +
      cor.alerta(" | Trauma: " + statusMental()),
  );
  console.log(cor.status("Globais: SALVAR | PAUSAR | FECHAR | FINALIZAR"));
  linha();
}

export async function abertura() {
  linha();
  console.log("193: MAR DE CINZAS");
  linha();
  console.log("Na madrugada mais fria do ano, Porto Esmeralda ainda parece dormir.");
  console.log("A Estacao 07 tenta atravessar mais um plantao de chuva, cafe velho e silencio.");
  console.log("La fora, o navio de cruzeiro Santa Aurora cruza a baia com turistas, musica baixa e luzes demais acesas.");
  console.log("");
  console.log("Por enquanto, tudo esta normal.");
  console.log("Isso e o que torna a sirene pior quando ela chega.");

  const genero = await perguntar("\nJogar como:\n1 - Bombeiro\n2 - Bombeira\n> ");
  estado.profissao = genero === "2" ? "bombeira" : "bombeiro";
  estado.nome = await perguntar("\nDigite o nome do " + estado.profissao + ":\n> ");

  const conjuge = await perguntar("\nVoce tem:\n1 - Esposa\n2 - Esposo\n> ");
  estado.conjuge = conjuge === "2" ? "esposo" : "esposa";

  console.log("\nPor que voce entrou para a corporacao?");
  console.log("1 - Perdi alguem em um acidente e nunca consegui aceitar.");
  console.log("2 - Cresci admirando bombeiros e queria ser util.");
  console.log("3 - Entrei para fugir de uma vida sem sentido.");
  console.log("4 - Minha familia esperava isso de mim.");
  console.log("5 - Eu nao sei mais. Talvez eu so nao saiba fazer outra coisa.");
  const motivo = await perguntar("> ");
  estado.motivo = motivo;

  if (motivo === "1") estado.trauma += 1;
  if (motivo === "2") estado.moral += 1;
  if (motivo === "3") estado.trauma += 1;
  if (motivo === "4") estado.confianca += 1;
  if (motivo === "5") {
    estado.trauma += 1;
    estado.moral += 1;
  }

  console.log("\nVoce entra no plantao como " + estado.profissao + " " + estado.nome + ".");
  console.log("O aquecedor range. Miles reclama do cafe. Caio finge que nao esta nervoso.");
}
