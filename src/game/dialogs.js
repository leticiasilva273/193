import { npcs } from "../data/npcs.js";
import { estado } from "./state.js";
import { cor, logFala, perguntar } from "./helpers.js";
import { passarTempoEstacao } from "./time.js";

export async function conversar(npcKey) {
  const npc = npcs[npcKey];
  if (!npc) return;

  if (!estado.dialogosUsados[npcKey]) estado.dialogosUsados[npcKey] = [];
  const disponiveis = npc.perguntas
    .map((pergunta, idx) => ({ pergunta, idx }))
    .filter(({ idx }) => !estado.dialogosUsados[npcKey].includes(idx));

  if (disponiveis.length === 0) {
    logFala(npc.nome, '"Ja falamos sobre tudo isso."');
    passarTempoEstacao();
    return;
  }

  console.log(cor.titulo(`\nEscolha o que falar com ${npc.nome}:`));
  disponiveis.forEach(({ pergunta }, i) => console.log(cor.opcao(`${i + 1} - "${pergunta.texto}"`)));
  console.log(cor.opcao("0 - Voltar"));

  const escolha = await perguntar("> ");
  const idx = Number.parseInt(escolha, 10) - 1;
  if (escolha === "0" || Number.isNaN(idx) || idx < 0 || idx >= disponiveis.length) return;

  const { pergunta, idx: indiceOriginal } = disponiveis[idx];
  estado.dialogosUsados[npcKey].push(indiceOriginal);

  logFala("Voce", `"${pergunta.texto}"`);
  logFala(npc.nome, pergunta.resposta);
  estado.confianca += 1;
  estado.moral += 1;
  passarTempoEstacao();
}
