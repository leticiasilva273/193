import { estado } from "./state.js";
import { destacarTexto, iniciarInterface, perguntar, registrarInterrupcao } from "./helpers.js";
import { final } from "./endings.js";
import { passarTempo, passarTempoEstacao, verificarAlertaTemperaturaBaixa } from "./time.js";
import { inventario } from "./inventory.js";
import { criarSalas } from "./rooms.js";
import { escolherInicioComSave, tratarComandoGlobal } from "./save.js";
import { abertura, mostrarStatus } from "./ui.js";

export async function jogo193() {
  iniciarInterface();
  const finalizarPorInterrupcao = () => {
    final("FINAL - SILENCIO NO RADIO", [
      "Voce larga tudo antes da historia terminar.",
      "Na Estacao 07, o radio continua chamando por alguns segundos.",
      "Depois, so resta uma linha muda no relatorio: partida encerrada antes da ocorrencia ser concluida.",
    ]);
  };
  registrarInterrupcao(finalizarPorInterrupcao);
  process.once("SIGINT", finalizarPorInterrupcao);

  const salas = criarSalas();

  const carregouRun = await escolherInicioComSave();
  if (!carregouRun) await abertura();

  while (true) {
    estado.salasVisitadas[estado.salaAtual] = true;
    mostrarStatus(salas);

    const sala = salas[estado.salaAtual];
    console.log(destacarTexto(sala.descricao()));

    const comando = (await perguntar("> ")).toUpperCase();
    if (await tratarComandoGlobal(comando)) continue;

    const comandos = typeof sala.comandos === "function" ? sala.comandos() : sala.comandos;
    const acao = comandos[comando];

    if (!acao) {
      if (estado.salaAtual === "Estacao07") {
        console.log("Voce perde alguns segundos sem fazer nada util.");
        passarTempoEstacao();
      } else {
        console.log("Comando invalido. No Santa Aurora, hesitar tambem gasta vida.");
        passarTempo("frio");
      }
      await verificarAlertaTemperaturaBaixa();
      continue;
    }

    if (acao === "inventario") {
      await inventario();
    } else {
      await acao();
    }

    await verificarAlertaTemperaturaBaixa();
  }
}
