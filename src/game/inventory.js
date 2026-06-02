import { estado } from "./state.js";
import { cor, logBom, logRuim, perguntar } from "./helpers.js";
import { passarTempo } from "./time.js";

export async function escolherItem() {
  const itens = Object.keys(estado.inventario);
  console.log(cor.item("\nEscolha um item:"));
  itens.forEach((item, i) => console.log(cor.item(i + 1 + " - " + item)));
  const escolha = await perguntar("> ");
  const numero = Number.parseInt(escolha, 10) - 1;

  if (Number.isNaN(numero) || numero < 0 || numero >= itens.length) {
    logRuim("Item invalido. Voce perde segundos preciosos.");
    passarTempo("frio");
    return "";
  }

  return itens[numero];
}

export async function inventario() {
  const itens = Object.keys(estado.inventario);
  console.log(cor.item("\nINVENTARIO"));
  itens.forEach((item, i) => console.log(cor.item(i + 1 + " - " + item)));

  const escolha = await perguntar("Numero do item, ou Enter para voltar:\n> ");
  if (escolha === "") return;

  const numero = Number.parseInt(escolha, 10) - 1;
  if (Number.isNaN(numero) || numero < 0 || numero >= itens.length) {
    logRuim("Escolha invalida.");
    passarTempo("frio");
    return;
  }

  const item = itens[numero];
  console.log(cor.item("\n" + item + ": " + estado.inventario[item]));

  if (item === "ERA") {
    const usar = await perguntar("Ativar ERA? S/N\n> ");
    if (usar.toUpperCase() === "S") {
      estado.eraAtivado = true;
      logBom("Voce ativa o ERA e confere a vedacao da mascara.");
    }
  }

  if (item === "Manta termica") {
    const usar = await perguntar("Usar Manta termica em si mesmo? S/N\n> ");
    if (usar.toUpperCase() === "S") {
      estado.temperatura += 1.5;
      logBom("Voce se enrola na manta. O calor volta aos seus dedos.");
      passarTempo(undefined, 3);
    }
  }
}
