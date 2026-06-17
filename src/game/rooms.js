import { estado } from "./state.js";
import { destacarTexto, logFala, perguntar } from "./helpers.js";
import { conversar } from "./dialogs.js";
import { escolherItem } from "./inventory.js";
import { final, resolverFinalDeEscape, verificarDerrota } from "./endings.js";
import { passarTempo, passarTempoEstacao } from "./time.js";
import {
  adicionarPista,
  chamarReforcosDaSaida,
  escolherPromessa,
  fazerPromessa,
  pedirAjudaRadio,
  salvar,
  vestirTrajeResgate,
} from "./actions.js";

export function criarSalas() {
  return {
    Estacao07: {
      nome: "Estacao 07",
      descricao: () => {
        if (!estado.alarmeTocado) {
          return (
            "A Estacao 07 esta estranhamente normal.\n" +
            "O aquecedor range, o cafe esta velho e a chuva bate nas janelas.\n" +
            "Miles esta no sofa. Caio revisa anotacoes. Ananda organiza a enfermaria.\n\n" +
            "1 - Conversar com Miles\n" +
            "2 - Conversar com Caio\n" +
            "3 - Conversar com Ananda\n" +
            (estado.celularDescarregado ? "" : "4 - Mandar mensagem para 'Meu Amor ❤️'\n") +
            "5 - Olhar o quadro de ocorrencias\n" +
            "6 - Tomar cafe e esperar"
          );
        }

        return (
          "O alarme esta tocando. Agora a estacao nao parece mais casa.\n" +
          "Antes de sair, voce precisa vestir o traje de resgate corretamente.\n\n" +
          "E - Vestir traje de resgate\n" +
          "1 - Revisar ERA\n" +
          "2 - Conferir kit de primeiros socorros\n" +
          "T - Entrar no caminhao"
        );
      },
      comandos: {
        "1": async () => {
          if (!estado.alarmeTocado) {
            await conversar("miles");
          } else {
            estado.eraConferido = true;
            estado.eraAtivado = true;
            estado.moral += 1;
            console.log("Voce confere o ERA, pressao e vedacao.");
            passarTempoEstacao();
          }
        },
        "2": async () => {
          if (!estado.alarmeTocado) {
            await conversar("caio");
          } else {
            estado.kitConferido = true;
            estado.confianca += 1;
            console.log("Voce reorganiza o kit. Ananda faz um aceno curto de aprovacao.");
            passarTempoEstacao();
          }
        },
        "3": async () => {
          if (!estado.alarmeTocado) {
            await conversar("ananda");
          } else {
            console.log("Nao ha tempo para perguntas agora. Helena aponta para o traje.");
            passarTempoEstacao();
          }
        },
        "4": async () => {
          if (estado.celularDescarregado) {
            console.log("Seu celular esta sem bateria. Nao da para mandar mensagens.");
            passarTempoEstacao();
            return;
          }

          if (estado.alarmeTocado) {
            console.log("Nao ha tempo para isso agora.");
            passarTempoEstacao();
            return;
          }

          const mensagensSequencia = [
            "Amor, se eu me atrasar, dá comida pro Chicó, por favor.",
            "Algo aconteceu?",
            "O que?",
          ];

          const respostasSequencia = [
            "Tenho algo para te contar.",
            "Nossa familia vai aumentar.",
            "[foto] foto de gatinho filhote ao lado de Chicó",
          ];

          const idx = Math.min(estado.mensagensEnviadas, mensagensSequencia.length - 1);
          const enviada = mensagensSequencia[idx];

          logFala("Voce", "'" + enviada + "'");
          logFala("Resposta", "'" + respostasSequencia[idx] + "'");

          estado.mensagensEnviadas += 1;
          estado.trauma = Math.max(0, estado.trauma - 1);

          if (estado.mensagensEnviadas >= 3) {
            estado.celularDescarregado = true;
            console.log("Seu celular vibra uma ultima vez e desliga. A opcao desaparece.");
          }

          passarTempoEstacao();
        },
        "5": async () => {
          if (!estado.alarmeTocado) {
            estado.rotaAlternativa = true;
            console.log("No quadro, voce nota a previsao de mar ruim perto da baia norte.")
            console.log("Ordem correta da vestimenta equipamentos  2, 5, 6, 7, 4, 1, 3 ")
           
            console.log(".");
          } else {
            console.log("O quadro de ocorrencias ja nao importa.");
          }
          passarTempoEstacao();
        },
        "6": async () => {
          if (!estado.alarmeTocado) {
            console.log("O cafe e ruim, quente e honesto.");
          } else {
            logFala("Helena", "arranca o copo da sua mao com o olhar.");
          }
          passarTempoEstacao();
        },
        E: vestirTrajeResgate,
        T: async () => {
          if (!estado.alarmeTocado) {
            console.log("O caminhao esta quieto na garagem. Ainda nao ha chamada.");
            passarTempoEstacao();
            return;
          }

          if (!estado.trajeVestido) {
            logFala("Helena", '"Sem traje completo, voce nao sobe no meu caminhao."');
            passarTempoEstacao();
            return;
          }

          estado.salaAtual = "Caminhao";
          console.log("Voce sobe no caminhao com a equipe. A porta fecha. A estacao fica para tras.");
        },
      },
    },

    Caminhao: {
      nome: "Caminhao da Estacao 07",
      descricao: () =>
        "A cidade passa em riscos de luz pela janela molhada.\n" +
        "O Santa Aurora ainda parece um cruzeiro visto de longe: luzes de festa tremendo dentro da fumaca.\n\n" +
        "1 - Falar com Miles\n" +
        "2 - Acalmar Caio\n" +
        "3 - Ouvir briefing de Helena\n" +
        "R - Pedir ajuda via radio\n" +
        "D - Descer no cais e entrar no bote",
      comandos: {
        "1": async () => {
          estado.milesVinculo += 1;
          logFala("Miles", 'encosta o ombro no seu: "Quando entrar, fica perto."');
        },
        "2": async () => {
          estado.caioEstado = "calmo";
          estado.confianca += 1;
          console.log("Voce faz Caio repetir o protocolo em voz baixa ate a respiracao dele obedecer.");
        },
        "3": async () => conversar("helena_estacao"),
        R: pedirAjudaRadio,
        D: async () => {
          estado.salaAtual = "Bote";
          console.log("O caminhao para no cais. A equipe desce direto para o bote de resgate.");
        },
      },
    },

    Bote: {
      nome: "Bote de Resgate",
      descricao: () =>
        "A agua bate no bote como se quisesse virar tudo de volta para a baia.\n" +
        "De perto, o cruzeiro parece errado: janelas de passageiros, cheiro quimico e silhuetas de caixas onde deveria haver bagagem.\n\n" +
        "W - Entrar pelo casco rasgado\n" +
        "M - Falar com Miles\n" +
        "C - Acalmar Caio\n" +
        "R - Pedir ajuda via radio\n" +
        "B - Inventario\n" +
        "X - Recusar a missao",
      comandos: {
        W: async () => {
          passarTempo("agua");
          estado.salaAtual = "Saguao";
        },
        M: async () => {
          estado.milesVinculo += 1;
          logFala("Miles", 'olha para o navio: "Promessas importam hoje. Cuidado com as que fizer."');
        },
        C: async () => {
          estado.caioEstado = "calmo";
          estado.confianca += 1;
          console.log("Voce fala baixo com Caio. Ele ainda treme, mas volta a respirar no ritmo certo.");
        },
        R: pedirAjudaRadio,
        B: "inventario",
        X: async () =>
          final("FINAL - COVARDE", [
            "Voce recusa a entrada.",
            "O navio continua queimando na sua frente.",
            "A Estacao 07 nunca mais fala seu nome do mesmo jeito.",
          ]),
      },
    },

    Saguao: {
      nome: "Saguao Principal",
      descricao: () => {
        let texto =
          "O saguao esta meio submerso. Malas abertas, folhetos de passeio e coletes infantis giram na agua preta.\n" +
          "Tres batidas fracas vem de tras de uma mesa tombada.\n";

        if (!estado.bentoSalvo && !estado.bentoMorto) {
          texto += "Bento, um menino de labios roxos, encara sua lanterna sem acreditar.\n\nI - Ajudar Bento\n";
        }

        return (
          texto +
          "W - Corredor principal\n" +
          "D - Deck principal\n" +
          "P - Procurar pistas\n" +
          "R - Pedir ajuda via radio\n" +
          "B - Inventario\n" +
          "X - Desistir"
        );
      },
      comandos: () => {
        const comandos = {
          W: async () => {
            passarTempo("fumaca");
            estado.salaAtual = "Corredor";
          },
          D: async () => {
            passarTempo("frio");
            estado.salaAtual = "Deck";
          },
          P: async () => {
            passarTempo("agua");
            console.log("Atras do balcao de excursões, uma planta do navio mostra um salao de recreacao onde agora ha uma porta industrial soldada.");
            adicionarPista("painel");
          },
          R: pedirAjudaRadio,
          B: "inventario",
          X: async () => final("FINAL - RETIRADA", ["Voce volta antes de entender o tamanho do desastre."]),
        };

        if (!estado.bentoSalvo && !estado.bentoMorto) {
          comandos.I = async () => {
            passarTempo("agua");
            console.log("Bento treme tanto que a manta parece fazer barulho.");
            console.log(destacarTexto("1 - Pedir para Miles falar com ele\n2 - Aproximar-se lentamente\n3 - Pegar Bento a forca\n4 - Dar manta termica primeiro\n5 - Perguntar dos pais"));
            const escolha = await perguntar("> ");

            if (escolha === "1" && estado.milesVinculo > 0) {
              salvar(1, "Miles fala baixo. Bento aceita a manta e deixa voces o levarem.");
              estado.bentoSalvo = true;
            } else if (escolha === "2") {
              estado.confianca += 1;
              salvar(1, "Voce se aproxima devagar. Bento segura sua manga e nao solta ate o bote.");
              estado.bentoSalvo = true;
            } else if (escolha === "3") {
              estado.trauma += 2;
              salvar(1, "Voce salva Bento rapido, mas ele grita ate ficar sem voz.");
              estado.bentoSalvo = true;
            } else if (escolha === "4") {
              salvar(1, "A manta termica devolve um pouco de cor ao rosto de Bento.");
              estado.bentoSalvo = true;
            } else if (escolha === "5") {
              estado.trauma += 1;
              logFala("Bento", "sussurra que viu uma mulher presa no refeitorio.");
              await escolherPromessa("Bento", "Levar Bento para casa.");
            } else {
              console.log("Voce hesita. Bento afunda mais no frio.");
              estado.trauma += 1;
            }
          };
        }

        return comandos;
      },
    },

    Deck: {
      nome: "Deck Principal",
      descricao: () => {
        let texto = "Vento, oleo, gelo e fuligem cobrem o deck. Cadeiras de piscina estao presas com cintas de carga. Bob, um Golden Retriever molhado, treme perto da grade.\n";
        if (!estado.helenaPassageiraSalva) texto += "Helena Martins, passageira ferida, esta presa em cabos.\n";
        return texto + "\nI - Ajudar Helena Martins\nG - Interagir com Bob\nA - Ponte de comando\nD - Area dos botes\nS - Saguao\nB - Inventario\nX - Desistir";
      },
      comandos: {
        I: async () => {
          if (estado.helenaPassageiraSalva) {
            console.log("Helena Martins ja foi retirada.");
            return;
          }
          passarTempo("frio");
          console.log(destacarTexto("1 - Estabilizar com kit\n2 - Cortar cabos rapidamente\n3 - Prometer voltar depois\n4 - Pedir informacoes antes de ajudar\n5 - Deixar para priorizar a sala de maquinas"));
          const escolha = await perguntar("> ");

          if (escolha === "1") {
            const item = await escolherItem();
            if (item === "Kit de primeiros socorros") {
              estado.helenaPassageiraSalva = true;
              salvar(1, "Voce estabiliza Helena e a retira dos cabos.");
            } else {
              console.log("O item nao resolve o ferimento.");
            }
          } else if (escolha === "2") {
            const item = await escolherItem();
            if (item === "Machado de bombeiro") {
              estado.helenaPassageiraSalva = true;
              estado.trauma += 1;
              salvar(1, "Voce corta os cabos. Foi bruto, mas ela vive.");
            } else {
              console.log("Os cabos continuam presos.");
            }
          } else if (escolha === "3") {
            await escolherPromessa("Helena Martins", "Voltar por Helena Martins.");
          } else if (escolha === "4") {
            estado.confianca -= 1;
            logFala("Helena", 'responde chorando: "Criancas foram para as cabines. O capitao ainda estava vivo."');
          } else {
            estado.moral -= 1;
            estado.trauma += 1;
            console.log("Voce segue. O pedido dela fica no vento.");
          }
        },
        G: async () => {
          passarTempo("frio");
          console.log("Bob usa um pequeno chapeu com o nome dele. Ha algo preso na coleira.");
          console.log(destacarTexto("1 - Dar bolinha de tenis\n2 - Bater no cachorro\n3 - Ver coleira\n4 - Chamar Bob pelo nome"));
          const escolha = await perguntar("> ");

          if (escolha === "1") {
            const item = await escolherItem();
            if (item === "Bolinha de tenis" && !estado.bobMachucado) {
              estado.bobConfianca += 2;
              estado.bobComVoce = true;
              estado.inventario["Chave da porta emergencial"] = "Chave que estava presa na coleira de Bob.";
              logFala("Bob", "se aproxima. Voce pega a chave e ele decide seguir voce.");
            } else {
              logFala("Bob", "recua. Ele nao confia nisso.");
            }
          } else if (escolha === "2") {
            estado.bobMachucado = true;
            estado.bobComVoce = false;
            estado.moral -= 5;
            estado.confianca -= 5;
            estado.trauma += 2;
            logFala("Bob", "foge assustado. O navio parece ficar mais silencioso depois disso.");
          } else if (escolha === "3") {
            console.log(estado.bobMachucado ? destacarTexto("Bob: nao deixa voce chegar perto.") : "Ha uma chave presa na coleira. Ele tambem tenta puxar voce na direcao das cabines.");
          } else if (escolha === "4") {
            estado.bobConfianca += 1;
            estado.bobComVoce = true;
            logFala("Bob", "reconhece o proprio nome e cola em voce, tremendo.");
          } else {
            logFala("Bob", "se afasta.");
          }
        },
        A: async () => {
          passarTempo("frio");
          estado.salaAtual = "Ponte";
        },
        D: async () => {
          passarTempo("frio");
          estado.salaAtual = "Botes";
        },
        S: async () => {
          passarTempo("frio");
          estado.salaAtual = "Saguao";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce volta para o bote enquanto o Santa Aurora continua chamando."]),
      },
    },

    Ponte: {
      nome: "Ponte de Comando",
      descricao: () => {
        let texto = "A ponte esta destruida. O vidro frontal parece uma teia rachada.\n";
        if (!estado.capitaoSalvo) texto += "Capitao Augusto Vale esta preso nas ferragens.\n";
        return texto + "\nI - Ajudar capitao\nP - Procurar registros\nS - Deck principal\nB - Inventario\nX - Desistir";
      },
      comandos: {
        I: async () => {
          if (estado.capitaoSalvo) {
            console.log("O capitao ja esta fora das ferragens.");
            return;
          }
          passarTempo("frio");
          console.log(destacarTexto("1 - Libertar com alicate\n2 - Exigir senha antes\n3 - Perguntar por que um cruzeiro tinha carga lacrada\n4 - Estabilizar primeiro\n5 - Deixar preso"));
          const escolha = await perguntar("> ");

          if (escolha === "1") {
            const item = await escolherItem();
            if (item === "Alicate hidraulico") {
              estado.capitaoSalvo = true;
              salvar(1, "Voce corta as ferragens. Augusto entrega a senha da porta emergencial.");
              estado.inventario["Senha da porta emergencial"] = "Senha dada pelo capitao Augusto.";
            }
          } else if (escolha === "2") {
            estado.confianca -= 1;
            estado.inventario["Senha da porta emergencial"] = "Senha dada sob pressao pelo capitao Augusto.";
            console.log("Ele da a senha, mas nao olha mais para voce do mesmo jeito.");
          } else if (escolha === "3") {
            estado.trauma += 1;
            console.log("Augusto quebra. Entre solucos, diz que tentou barrar as caixas que entraram depois do embarque dos passageiros.");
            adicionarPista("diario");
          } else if (escolha === "4") {
            const item = await escolherItem();
            if (item === "Kit de primeiros socorros") {
              estado.capitaoSalvo = true;
              salvar(1, "Voce estabiliza Augusto antes de cortar as ferragens. Ele ajuda pelo radio.");
              estado.inventario["Senha da porta emergencial"] = "Senha dada pelo capitao Augusto.";
            }
          } else {
            estado.moral -= 1;
            console.log("Voce deixa Augusto preso. A ponte parece menor quando voce vira as costas.");
          }
        },
        P: async () => {
          passarTempo("fumaca");
          console.log("O computador da ponte ainda mostra o roteiro turistico, mas a aba escondida lista conteineres sem origem.");
          adicionarPista("manifesto");
          adicionarPista("audio");
        },
        S: async () => {
          passarTempo("frio");
          estado.salaAtual = "Deck";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce abandona a ponte e a verdade junto com ela."]),
      },
    },

    Botes: {
      nome: "Area dos Botes",
      descricao: () =>
        "Cabos congelados prendem botes auxiliares. Sobreviventes batem nas janelas de dentro.\n\n" +
        "I - Liberar botes\nA - Deck principal\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          if (estado.botesLiberados) {
            console.log("Os botes ja foram liberados.");
            return;
          }
          passarTempo("frio");
          const item = await escolherItem();
          if (item === "Machado de bombeiro") {
            estado.botesLiberados = true;
            salvar(2, "Voce corta os cabos congelados. Dois sobreviventes conseguem sair.");
          } else {
            console.log("O item nao corta os cabos.");
          }
        },
        A: async () => {
          passarTempo("frio");
          estado.salaAtual = "Deck";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce deixa os botes presos ao navio."]),
      },
    },

    Corredor: {
      nome: "Corredor Principal",
      descricao: () =>
        "O corredor e um pulmao de fumaca, metal molhado e alarmes distorcidos.\n\n" +
        "W - Cabines\nA - Refeitorio\nD - Enfermaria\nE - Escada inferior\nS - Saguao\nI - Ativar ERA\nR - Pedir ajuda via radio\nB - Inventario\nX - Desistir",
      comandos: {
        W: async () => {
          passarTempo("fumaca");
          estado.salaAtual = "Cabines";
        },
        A: async () => {
          passarTempo("fumaca");
          estado.salaAtual = "Refeitorio";
        },
        D: async () => {
          passarTempo("fumaca");
          estado.salaAtual = "Enfermaria";
        },
        E: async () => {
          passarTempo("fumaca");
          estado.salaAtual = "Escada";
        },
        S: async () => {
          passarTempo("fumaca");
          estado.salaAtual = "Saguao";
        },
        I: async () => {
          passarTempo("fumaca");
          estado.eraAtivado = true;
          console.log("Voce ativa o ERA. O mundo fica reduzido ao som da propria respiracao.");
        },
        R: pedirAjudaRadio,
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce recua pelo corredor antes que ele vire tumulo."]),
      },
    },

    Cabines: {
      nome: "Cabines",
      descricao: () => {
        let texto = "Agua sobe pelo corredor. Lara, uma crianca de 9 anos, mantem outras acordadas.\n";
        if (estado.bobComVoce) texto += "Bob choraminga e empurra uma porta com o focinho.\n";
        texto += "\nI - Salvar criancas\n";
        if (estado.bobComVoce) texto += "E - Seguir Bob ate Ema\n";
        return texto + "S - Corredor principal\nB - Inventario\nX - Desistir";
      },
      comandos: () => {
        const comandos = {
        I: async () => {
          if (estado.criancasSalvas) {
            console.log("As criancas ja foram retiradas.");
            return;
          }
          passarTempo("agua");
          let menuCriancas = "1 - Forcar porta com Halligan\n2 - Quebrar com machado\n";
          if (estado.bobComVoce) menuCriancas += "3 - Usar Bob para acalmar as criancas\n";
          menuCriancas += "4 - Conversar com Lara\n5 - Voltar depois";
          console.log(destacarTexto(menuCriancas));
          const escolha = await perguntar("> ");

          if (escolha === "1") {
            const item = await escolherItem();
            if (item === "Pe de cabra Halligan") {
              estado.criancasSalvas = true;
              salvar(3, "Voce abre a porta. Lara sai por ultimo, conferindo se todos vieram.");
            }
          } else if (escolha === "2") {
            const item = await escolherItem();
            if (item === "Machado de bombeiro") {
              estado.criancasSalvas = true;
              estado.trauma += 1;
              salvar(3, "O golpe assusta as criancas, mas abre caminho.");
            }
          } else if (escolha === "3" && estado.bobComVoce) {
            estado.criancasSalvas = true;
            estado.confianca += 2;
            salvar(3, "Bob deita perto delas. O panico baixa o bastante para a retirada.");
          } else if (escolha === "4") {
            logFala("Lara", 'sussurra: "Tem um bebe no refeitorio. Nao deixa ele dormir."');
            await escolherPromessa("Noah", "Voltar pelo bebe no refeitorio.");
          } else {
            estado.trauma += 1;
            console.log("A agua continua subindo.");
          }
        },
        S: async () => {
          passarTempo("agua");
          estado.salaAtual = "Corredor";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["As vozes das cabines ficam para tras."]),
        };

        if (estado.bobComVoce) {
          comandos.E = async () => {
          passarTempo("agua");
          estado.emaEncontrada = true;
          logFala("Bob", "guia voce ate Ema, sua humana, muda de choque e quase hipotermica.");
          const item = await escolherItem();
          if (item === "Manta termica" || item === "Kit de primeiros socorros") {
            estado.emaSalva = true;
            salvar(1, "Voce estabiliza Ema. Bob encosta a cabeca no colo dela.");
          } else {
            logFala("Ema", "precisa de aquecimento e cuidado imediato.");
          }
          };
        }

        return comandos;
      },
    },

    Refeitorio: {
      nome: "Refeitorio",
      descricao: () =>
        "Vapor, fogo, plastico queimado e mesas derretidas. O refeitorio deveria ter mesas de jantar, mas varias foram empilhadas para esconder caixas de madeira marcadas com numeros raspados. A familia Nogueira esta presa atras delas.\n\n" +
        "I - Ajudar familia\nS - Corredor principal\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          if (estado.familiaSalva) {
            console.log("A familia Nogueira ja escapou.");
            return;
          }
          passarTempo("fogo");
          console.log(destacarTexto("1 - Salvar primeiro o bebe Noah\n2 - Salvar Marina\n3 - Salvar Isabela\n4 - Ajudar Rafael a conter o fogo\n5 - Usar mangueira para abrir rota para todos"));
          const escolha = await perguntar("> ");

          if (escolha === "5") {
            const item = await escolherItem();
            if (item === "Mangueira naval") {
              estado.familiaSalva = true;
              estado.temperatura -= 0.7;
              salvar(4, "A rota abre no vapor. A familia Nogueira sai inteira, tremendo e viva.");
            }
          } else if (escolha === "3" && estado.claraSalva) {
            estado.familiaSalva = true;
            salvar(4, "Voce chama Clara. Juntos, voces tiram Isabela e a familia inteira.");
          } else if (["1", "2", "3", "4"].includes(escolha)) {
            estado.vitimasSalvas += 2;
            estado.vitimasMortas += 2;
            estado.trauma += 3;
            estado.moral -= 1;
            console.log("Voce salva parte da familia. O resto vira silencio atras do fogo.");
          } else {
            console.log("A indecisao custa caro no refeitorio.");
            estado.trauma += 1;
          }
        },
        S: async () => {
          passarTempo("fogo");
          estado.salaAtual = "Corredor";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["O refeitorio continua queimando atras de voce."]),
      },
    },

    Enfermaria: {
      nome: "Enfermaria",
      descricao: () =>
        'Clara Vasconcelos atende feridos com as maos tremendo. "Se respira, ainda e meu paciente."\n\n' +
        "I - Ajudar Clara\nF - Conversar com Clara\nS - Corredor principal\nR - Pedir ajuda via radio\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          if (estado.claraSalva) {
            console.log("Clara ja esta coordenando a retirada dos feridos.");
            return;
          }
          passarTempo("frio");
          console.log(destacarTexto("1 - Dar kit para Clara\n2 - Mandar Clara evacuar\n3 - Ajudar a estabilizar feridos\n4 - Perguntar sobre vitimas\n5 - Deixar Clara"));
          const escolha = await perguntar("> ");

          if (escolha === "1" || escolha === "3") {
            const item = await escolherItem();
            if (item === "Kit de primeiros socorros") {
              estado.claraSalva = true;
              salvar(3, "Com o kit, Clara estabiliza feridos que ainda respiravam.");
            }
          } else if (escolha === "2") {
            if (estado.confianca >= 2) {
              estado.claraSalva = true;
              salvar(1, "Clara aceita evacuar levando uma vitima apoiada no ombro.");
            } else {
              logFala("Clara", "se recusa. Voce ainda nao ganhou esse direito.");
            }
          } else if (escolha === "4") {
            logFala("Clara", "fala da familia no refeitorio e de um marinheiro preso no deposito.");
          } else {
            estado.moral -= 1;
            logFala("Clara", "nao responde quando voce sai.");
          }
        },
        F: async () => conversar("clara"),
        S: async () => {
          passarTempo("frio");
          estado.salaAtual = "Corredor";
        },
        R: pedirAjudaRadio,
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce abandona a enfermaria improvisada."]),
      },
    },

    Escada: {
      nome: "Escada Inferior",
      descricao: () =>
        "Oleo e agua congelada tornam cada degrau uma armadilha.\n\n" +
        "W - Sala de maquinas\nD - Deposito\nS - Corredor principal\nB - Inventario\nX - Desistir",
      comandos: {
        W: async () => {
          passarTempo("metanol");
          estado.salaAtual = "Maquinas";
        },
        D: async () => {
          passarTempo("frio");
          estado.salaAtual = "Deposito";
        },
        S: async () => {
          passarTempo("frio");
          estado.salaAtual = "Corredor";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce volta antes da parte mais quente do navio."]),
      },
    },

    Deposito: {
      nome: "Deposito",
      descricao: () =>
        "Caixas sem etiqueta deslizam com a inclinacao do navio. Uma delas abre e revela pecas de armas enroladas em toalhas do cruzeiro. Davi Torres esta pendurado sobre agua escura e oleo.\n\n" +
        "I - Salvar Davi\nS - Escada inferior\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          if (estado.daviSalvo) {
            console.log("Davi ja foi retirado.");
            return;
          }
          passarTempo("frio");
          console.log(destacarTexto("1 - Usar corda\n2 - Usar alicate\n3 - Prometer protecao se ele contar a verdade\n4 - Mandar segurar e voltar depois\n5 - Cortar caminho sem ajudar"));
          const escolha = await perguntar("> ");

          if (escolha === "1") {
            const item = await escolherItem();
            if (item === "Corda de resgate") {
              estado.daviSalvo = true;
              salvar(1, "Voce puxa Davi. Ele conta que a carga entrou depois dos passageiros, sem passar pela lista oficial.");
              adicionarPista("davi");
            }
          } else if (escolha === "2") {
            const item = await escolherItem();
            if (item === "Alicate hidraulico") {
              estado.daviSalvo = true;
              salvar(1, "Voce solta a ferragem e tira Davi pelo colete. Ele aponta para caixas que nao pertencem a um cruzeiro.");
              adicionarPista("davi");
            }
          } else if (escolha === "3") {
            fazerPromessa("Davi", "Proteger Davi da empresa.");
            adicionarPista("davi");
          } else if (escolha === "4") {
            await escolherPromessa("Davi", "Voltar pelo marinheiro Davi.");
          } else {
            estado.moral -= 1;
            estado.trauma += 1;
            logFala("Davi", "grita seu nome mesmo sem saber qual e.");
          }
        },
        S: async () => {
          passarTempo("frio");
          estado.salaAtual = "Escada";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["O deposito range atras de voce."]),
      },
    },

    Maquinas: {
      nome: "Sala de Maquinas",
      descricao: () =>
        "Calor, vapor toxico, metal vermelho e fogo que nem sempre aparece.\n" +
        "Atras de uma parede falsa com pintura de area tecnica, tres problemas disputam seu tempo: tanque, valvula e painel eletrico.\n\n" +
        "I - Controlar fogo\nV - Fechar valvula\nP - Desligar painel\nD - Porta emergencial\nS - Escada inferior\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          if (estado.fogoControlado) {
            console.log("O foco principal ja esta controlado.");
            return;
          }
          passarTempo("metanol");
          const item = await escolherItem();
          if (item === "Mangueira naval") {
            estado.fogoControlado = true;
            estado.temperatura -= 1.2;
            estado.moral += 1;
            console.log("Voce reduz o fogo principal. O tanque ainda exige respeito, mas nao grita mais.");
          } else {
            console.log("Esse item nao segura o incendio principal.");
          }
        },
        V: async () => {
          passarTempo("metanol");
          estado.valvulaFechada = true;
          estado.moral += 1;
          console.log("A valvula range, trava, e entao cede. O risco de explosao cai.");
        },
        P: async () => {
          passarTempo("metanol");
          estado.painelDesligado = true;
          console.log("As luzes morrem por alguns segundos. Quando voltam, o curto parou de alimentar o caos.");
          adicionarPista("painel");
        },
        D: async () => {
          passarTempo("fogo");
          estado.salaAtual = "Porta";
        },
        S: async () => {
          passarTempo("fogo");
          estado.salaAtual = "Escada";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce sai da sala de maquinas antes que ela escolha por voce."]),
      },
    },

    Porta: {
      nome: "Porta Emergencial",
      descricao: () =>
        "A saida traseira esta bloqueada. O metal esta quente e a estrutura estala.\n\n" +
        "I - Abrir porta\nS - Sala de maquinas\nB - Inventario\nX - Desistir",
      comandos: {
        I: async () => {
          passarTempo("fogo");
          let menuPorta = "1 - Usar chave de Bob\n";
          if (estado.inventario["Senha da porta emergencial"]) menuPorta += "2 - Usar senha do capitao\n";
          menuPorta += "3 - Arrombar com Halligan";
          console.log(destacarTexto(menuPorta));
          const escolha = await perguntar("> ");

          if (escolha === "1" && estado.inventario["Chave da porta emergencial"]) {
            estado.portaAberta = true;
            estado.salaAtual = "Saida";
            console.log("A chave encaixa. A porta abre com um suspiro metalico.");
          } else if (escolha === "1") {
            console.log("Voce nao tem essa chave.");
          } else if (escolha === "2" && estado.inventario["Senha da porta emergencial"]) {
            estado.portaAberta = true;
            estado.salaAtual = "Saida";
            console.log("A senha aciona a trava. A porta abre.");
          } else if (escolha === "3") {
            const item = await escolherItem();
            if (item === "Pe de cabra Halligan") {
              passarTempo("fogo", 3);
              estado.portaAberta = true;
              estado.salaAtual = "Saida";
              estado.ferimentos += 1;
              console.log("Voce arromba a porta. Parte do teto cai atras de voce.");
            }
          } else {
            console.log("A porta nao abre.");
          }
        },
        S: async () => {
          passarTempo("fogo");
          estado.salaAtual = "Maquinas";
        },
        B: "inventario",
        X: async () => final("FINAL - RETIRADA", ["Voce volta da porta antes da saida."]),
      },
    },

    Saida: {
      nome: "Saida Traseira",
      descricao: () =>
        "A plataforma inclinada mostra o bote la embaixo. O radio chia com pedidos de socorro quebrados.\n\n" +
        "R - Chamar reforcos\n" +
        "S - Escapar agora\n" +
        "V - Voltar por uma ultima vitima\n" +
        "M - Mandar Miles voltar\n" +
        "C - Fechar comporta manualmente\n" +
        "B - Inventario",
      comandos: {
        R: chamarReforcosDaSaida,
        S: async () => {
          passarTempo("frio");
          resolverFinalDeEscape();
        },
        V: async () => {
          passarTempo("fogo", 3);
          estado.trauma += 2;
          estado.vitimasSalvas += 1;
          console.log("Voce volta uma ultima vez e tira alguem sem nome do corredor.");
          resolverFinalDeEscape(true);
        },
        M: async () => {
          passarTempo("frio");
          if (estado.milesVinculo >= 2) {
            estado.vitimasSalvas += 1;
            estado.trauma += 1;
            logFala("Miles", "volta e retorna carregando uma vitima. Ele nao tenta sorrir desta vez.");
          } else {
            estado.trauma += 2;
            logFala("Miles", "hesita. A ordem chega tarde demais.");
          }
          resolverFinalDeEscape();
        },
        C: async () => {
          passarTempo("metanol", 2);
          if (estado.fogoControlado && estado.valvulaFechada) {
            final("FINAL 3 - MARTIR", [
              "Voce fecha a comporta manualmente e salva o bote.",
              "Miles tenta voltar, mas Helena o segura pelo colete.",
              'Central: "Unidade 193, responda."',
              "Depois, apenas o mar.",
            ]);
          } else {
            verificarDerrota();
            resolverFinalDeEscape();
          }
        },
        B: "inventario",
      },
    },
  };
}
