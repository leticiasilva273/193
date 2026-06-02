# 193: Mar de Cinzas

Jogo narrativo de terminal feito em JavaScript/Node.js, usando ESModules e uma estrutura modular preparada para expansoes futuras.

## Sinopse

Na madrugada mais fria do ano, a Estacao 07 recebe um chamado de emergencia: uma explosao atingiu o cruzeiro Santa Aurora na baia norte. A bordo ha passageiros presos, fumaca, agua gelada, fogo invisivel e sinais discretos de que o navio escondia algo atras da fachada turistica.

Voce joga como um bombeiro ou uma bombeira em uma missao de resgate onde cada escolha consome tempo, altera a confianca dos sobreviventes e pode mudar completamente o final.

## Objetivo do jogador

Entrar no Santa Aurora, salvar o maior numero possivel de vitimas, controlar os riscos principais do navio, coletar pistas sobre a causa do desastre e escapar vivo.

## Como instalar

```bash
npm install
```

O projeto usa `chalk` para colorir a interface do terminal.

## Como executar

```bash
npm start
```

## Save local

O jogo salva runs localmente em `.localstorage/193-mar-de-cinzas-run.json`.

Comandos globais disponiveis durante a partida:

- `SALVAR`: grava a run atual.
- `PAUSAR`: pergunta se deseja salvar e encerra o jogo.
- `FECHAR`: fecha sem salvar depois de avisos de confirmacao.
- `FINALIZAR`: apaga a run salva e encerra; ao abrir de novo, nao havera run antiga para carregar.

Se existir uma run salva, o jogo oferece a opcao de carregar antes de iniciar uma nova partida.

## Estrutura do projeto

```txt
src/
├── main.js
├── game/
│   ├── gameLoop.js
│   ├── state.js
│   ├── rooms.js
│   ├── actions.js
│   ├── dialogs.js
│   ├── inventory.js
│   ├── endings.js
│   ├── time.js
│   ├── helpers.js
│   └── ui.js
└── data/
    ├── clues.js
    ├── npcs.js
    ├── items.js
    └── endingsData.js
```

## Arquivos principais

- `src/main.js`: inicia o jogo.
- `src/game/gameLoop.js`: controla o loop principal do terminal.
- `src/game/state.js`: concentra todo o estado do jogo.
- `src/game/rooms.js`: contem todas as salas, descricoes e comandos.
- `src/game/actions.js`: agrupa acoes reutilizaveis, como escolhas narrativas, pistas, salvamentos, radio e traje.
- `src/game/dialogs.js`: controla conversas com NPCs.
- `src/game/inventory.js`: mostra, inspeciona e seleciona itens.
- `src/game/endings.js`: verifica e executa finais.
- `src/game/time.js`: controla tempo, oxigenio, temperatura, ferimentos e derrotas.
- `src/game/helpers.js`: contem funcoes auxiliares de terminal.
- `src/game/ui.js`: exibe abertura e status.
- `src/data/`: guarda dados de itens, pistas, NPCs e finais.

## Mecanicas principais

### Tempo

Quase toda acao consome tempo. Na estacao, o tempo leva ate o acionamento do alarme. Depois do alarme, ha poucos movimentos para entrar no caminhao. No navio, o tempo tambem pressiona o jogador ate possiveis finais de derrota.

### Trauma

O trauma aumenta quando o jogador toma decisoes duras, falha em momentos importantes ou presencia situacoes extremas. Ele aparece no relatorio final como estado mental.

### Temperatura

Ambientes frios, agua gelada, fogo e metanol alteram a temperatura corporal. Hipotermia ou calor extremo podem causar derrota.

Quando a temperatura fica baixa demais, o jogo avisa o jogador. Ele pode usar a Manta termica ou arriscar mais um movimento; se arriscar, o proximo movimento precisa ser para um ambiente sem agua para recuperar calor.

### Oxigenio

Areas com fumaca reduzem oxigenio quando o ERA nao esta ativo. Se o oxigenio chegar a zero, o jogador perde por sufocamento.

### Moral

A moral representa o peso etico das escolhas. Salvar pessoas, agir com honestidade e cumprir decisoes importantes pode aumentar esse valor.

### Confianca

A confianca mede como sobreviventes e equipe respondem ao jogador. Algumas escolhas dependem de confianca acumulada.

### Escolhas

Cada sala oferece comandos diferentes. Algumas escolhas exigem itens corretos; outras dependem de vinculos, pistas ou estados anteriores.

Na abertura, o jogador tambem escolhe se tem esposa ou esposo. Essa escolha aparece no epilogo dos finais bons.

### Multiplos finais

O jogo possui finais diferentes conforme vitimas salvas, pistas coletadas, uso do radio, estado de Bob, controle do fogo e decisoes na saida.

### Inventario

O inventario inclui ferramentas de resgate, ERA, radio, manta, kit medico e outros itens. Varios desafios exigem selecionar o item certo.

A Manta termica tambem pode ser usada em si mesmo pelo inventario para recuperar temperatura, consumindo tempo.

### Pistas

Pistas revelam aos poucos que o desastre pode nao ter sido acidente e que o Santa Aurora talvez fosse usado como fachada para contrabando. Elas influenciam finais ligados a verdade sobre o navio.

### Sobreviventes

As vitimas salvas e mortas sao acompanhadas pelo estado do jogo e aparecem no relatorio final.

### Interface colorida

O terminal usa cores para destacar status, itens, pistas, comandos, perigo, frio, agua, fogo, toxicos, finais bons e finais ruins. Falas de personagens aparecem com o nome em destaque para diferenciar melhor dialogo, narracao e escolhas do jogador.

## Requisitos

- Node.js 18 ou superior recomendado.
- Terminal com suporte a entrada interativa.

## Observacao

Esta versao reorganiza o jogo original em modulos, corrige a sala `Saida` que estava estruturalmente quebrada e mantem a historia, dialogos, escolhas, sistemas e finais existentes.
