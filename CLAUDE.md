# Treino — acompanhamento de treino na academia

App web estático, usado no celular durante o treino. Endereço oficial:
**https://treino.vexlura.com.br** (VPS, `/opt/treino`, atrás do proxy de `/opt/proxy`; ler o README
de lá antes de mexer). Publicar = commit e `bash servidor/vps/publicar.sh`, que envia o último
commit e confere. O endereço antigo, **https://ivanalvesr.github.io/treino/** (GitHub Pages,
`git push`, ~1 min), fica no ar para as pessoas trazerem os treinos.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | **O app inteiro.** HTML + CSS + JS + ilustrações SVG, sem framework e sem dependência externa. |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | PWA: instalável no Android e funciona offline. |
| `fundo-dia.webp`, `fundo-noite.webp` | Fotos de fundo do Início. Ficam no cache do `sw.js` e na lista do `publicar.sh`. |
| `teste-ilustracoes.html` | Folha de contato das ilustrações (gerada, não editar à mão). |
| `servidor/` | Contas e IA. Não faz parte do app publicado. O repositório é **público**: `.env`, bancos e chaves ficam fora do git. |
| `ex3d/` | Imagens 3D dos exercícios (geradas, não editar à mão). Vão para o app. |
| `ferramentas/` | Scripts Node que geram as ilustrações e os ícones. Não vão para o app. |

## Como mexer

**Treino, séries, reps, exercícios**: bloco `PROGRAMAS` no `index.html`, entre
os comentários `BLOCO DE DADOS DO TREINO` e `FIM DO BLOCO DE DADOS`. Formato:
`["Grupamento", "Nome", séries, "reps", "RIR", opcional]`. O 6º campo `true`
marca exercício opcional (selo no card, fora da conta do progresso).

**Ilustrações**: nunca editar o SVG no `index.html` à mão. As poses ficam em
`ferramentas/exercicios.js` descritas por ângulos de articulação; o motor de
figura humana é `ferramentas/figura.js`. Depois de editar:

    node ferramentas/build.js

**Movimento**: todos se movem; o campo `anim` fica em `exercicios.js` ou, para os
mais antigos, em `ferramentas/movimentos.js` (perfil e corpo de frente). Anima em
qualquer tamanho, enquanto está visível na tela; `ferramentas/anima.js` explica as opções. O corpo é montado com
peças de `ferramentas/corpo.js`, guardadas uma vez no app. O volume vem de
degradês (`volume`, com os tons `--*-s` do tema). A subida é mais rápida que a descida: exercício que
começa em cima entra na lista `DESCE` de `anima.js`. Cada músculo é feito de feixes (`ventre()`), com
fibras; o build para se cotovelo ou joelho dobrar para o lado errado. Conferir se os
pés não deslizam e se o corpo acompanha o aparelho.

O build regenera os `<symbol>`, os mapas `ANIM` e `ILLU` dentro do `index.html` e a folha de
contato. Ícones do app: `node ferramentas/mkicons.js`. Página de demonstração
com um mês de dados fictícios: `node ferramentas/mkexemplo.js` (fica em
`ferramentas/`, não commitar).

**Imagens 3D** (`FOTO3D`, `montarFoto()`, `ferramentas/3d/`): manequim cinza sem rosto, músculo em laranja e aparelho cinza-escuro, no
estilo que o usuário aprovou. Todos os 76 exercícios têm. Cada um é
uma função em `ex3d.py` (segunda), `ex3d_b.py` (os outros dias) ou `ex3d_c.py` (outros programas e trocas): pose de 0 a 1, aparelho e câmera. `prova.sh` mostra início e fim de vários em uma folha. O cabo é cinza médio
para aparecer nos dois temas. O glúteo é pintado por cima do short (`no_short()`); auxiliar que a câmera não mostra fica sem marca e sem "a". O corpo montado fica guardado em
`modelo/pronto` e se refaz sozinho quando os scripts do corpo mudam; `bash baixar.sh` traz o corpo (MakeHuman, CC0) e `BLENDER=... bash gerar.sh id`
gera os 20 quadros em uma folha só, grande e pequena (~270 KB por exercício). A pasta do modelo e os quadros ficam fora do git. Entrou em
`FOTO3D`, substitui o desenho, que continua como reserva: não apagar o `<symbol>` nem o `ANIM` dele. A imagem só é baixada quando aparece na tela e fica
guardada para uso sem internet. Trocou imagem já publicada: pôr `v` nela em `FOTO3D` (ou subir `FOTO_VER`, que faz todos baixarem tudo de novo). As imagens do RepDB, que serviram de referência de estilo, são pagas: não usar.

**Aparelhos de academia grande**: ficam em `ferramentas/aparelhos.js`, descritos só
pelo movimento; as poses paradas saem dele. "Crucifixo inverso" já é o da máquina.
A adutora tem grupamento próprio ("Adutores") para não virar troca da abdutora.

**Ângulo do desenho**: de lado é o padrão. Quando os braços cobrem o músculo (supino livre,
desenvolvimento, puxadas, barra fixa), o desenho fica em `ferramentas/frontais.js`, de frente ou de
costas, com braços em 3D, e vale por cima dos outros arquivos. Supino reto é visto de cima,
porque de frente parecia inclinado. Face pull de costas foi testado e ficou pior que de lado.

**Como fazer** (`COMO`, no bloco de dados): ajuste, execução e o que evitar, por id do
desenho. Exercício novo precisa de entrada. Aparece no card do treino e na biblioteca.

**Biblioteca de exercícios** (menu "Exercícios"): lista tudo que está no `ILLU`,
uma linha por desenho, em uma lista por grupamento. O bloco azul é a busca, com os grupos em uma fila que rola de lado (`data-bibg`);
o desenho grande e o "como fazer" abrem na própria linha. Exercício desenhado que não está em nenhum programa
precisa de grupamento em `GRUPO_FORA` e de aparelho em `APARELHO`, no bloco
de dados.

**Ícones dos cartões** (`ICO`, `icone()`, `titulo()`): Início, Evolução e Perfil usam o mesmo ícone e a mesma cor por
assunto (`COR_ICO`): treino azul, saúde verde, IA roxo, conta e dados cinza. Amarelo é só para pendência. Em Treino e Exercícios
há poucos ícones de propósito; o desenho fica em um quadro que redefine `--card`, porque o contorno do corpo (`.cont`) usa a cor do fundo.

**Cores**: sempre pelas variáveis de `:root`, com o par em
`:root[data-tema="claro"]`. O escuro é o padrão; a escolha fica em `tw1:tema`,
por aparelho.
Há quatro opções em Perfil, Cores do app (`tw1:cor`, por aparelho, `CORES`, `renderCores()`): azul, a padrão, e três escolhidas pelo
usuário, sempre 60/30/10: cereja (cinza gelo `#E6E9EE`, azul ardósia `#2A3547`, vermelho `#F0284A`), ciano (índigo `#1C1747`, pêssego
`#FFD2B3`, ciano `#00D2FF`) e violeta (ébano `#1C1612`, estuque `#E3D9CC`, violeta `#6F3CFF`). Cada uma tem seu bloco `CORES ...` no CSS;
cor nova precisa do par em todas. Na ciano e na violeta o bloco de destaque é o tema oposto ao da tela. Texto em cor de destaque usa
`--accent-tx` e item escolhido usa `--sel`. Sem tema escolhido, a cereja abre no claro e as outras no escuro.
Nas imagens 3D o músculo é laranja fixo; cada opção gira a matiz por CSS (`svg image`, `hue-rotate`) para bater com `--mus` e a legenda.

## Decisões que não dá para inferir do código

**Início e troca de treino**: a troca vale só para o dia (`tw1:troca:<nome>`) e
não mexe no programa. A ordem de escolha do treino do dia está em
`treinoDeHoje()`. Treino em andamento abre direto nele, não no Início.
O Início não tem "Trocar treino" (pedido do usuário): outro treino se escolhe nas abas da tela Treino. Só o dia de descanso oferece a lista ("Treinar mesmo assim").
Aba de dia já treinado na semana abre com as marcações dele (`sessPassada()`): editar corrige aquele dia, e "Treinar de novo hoje" começa outra anotação.
Atualizar a página fica na tela em que a pessoa estava (`guardarTela()`, `reabrirTela()`, em sessionStorage); fechar e abrir o app, ou outro dia, começa do zero.

**Onde fica cada assunto** (reorganizado a pedido do usuário, que achou tudo misturado): cinco lugares no menu, e
cada assunto em um só. Início = hoje e esta semana. Treino = anotar. Exercícios = consulta. Evolução = números, gráficos,
treinos feitos e medidas. Perfil (`renderPerfil()`) = linhas com ícone (`ICO`) do que se ajusta de vez em quando: programa, dias, IA,
anamnese, suplementos, conta, cores, cópia (`renderCopia()`) e troca de pessoa (`renderPessoas()`, também a entrada sem perfil).
Recurso novo entra em um desses lugares, não em dois. Tela aberta pelo Perfil entra em `DENTRO` e usa `topoDe()`, que
põe o link de voltar para onde a pessoa estava.

**Layout do Início** (pedido do usuário): a tela responde só "o que faço hoje". Uma foto (`#foto`) fica fixa atrás de tudo, com zoom quase
imperceptível, parado para quem pede menos movimento. À direita do homem (`.ceu`): os músculos do dia, um por linha, e o número de séries,
o maior texto da tela; o texto não pode cobrir o homem, e um degradê só nesse canto (de dia, azul-céu transparente, para a foto aparecer; branco e laranja foram testados e recusados) garante a leitura. Embaixo, um cartão de
vidro (`.folha`, `backdrop-filter`): botão do treino, "Lembretes de hoje" (suplementos e UMA sugestão por vez: cópia, anamnese, adaptação,
peso ou exame) e a lista simples (`.resto`): semana, cardio, progressão e semanas seguidas. O aviso de saúde de nível alto vem antes dos
lembretes. O topo fica transparente até rolar (`rolou`). `--ceu` é a altura da foto antes do cartão. Ícones de traço 1.6, sem fundo colorido.
Semanas anteriores ficam no calendário da Evolução e os dias de treino, no Perfil. O gráfico de séries (`graficoSemanas()`) e "Hora de subir
a carga" (`cartaoSubir()`) ficam em Evolução.

**Dia e noite no Início** (`aplicarHora()`, `html[data-hora]`): segue o sol, não o tema; por isso o botão de tema some ali. De dia, foto clara,
texto escuro e vidro claro, com a cor escolhida no Perfil nos botões. Depois do pôr do sol, foto da noite, texto branco, vidro escuro e uma cor
só, o laranja das luzes da foto (`#f98e08`), no lugar da cor escolhida; só o aviso de saúde continua vermelho. O sol é calculado (`solDe()`) pela
cidade do fuso do celular (`CIDADE`), sem pedir localização. A troca leva 2 s: a foto da noite aparece por cima e as cores passam aos poucos
porque estão registradas com `@property`; cor nova do vidro entra nessa lista. Teste escondido: três toques na data (`#ensaio`); não é gravado.

**Vidro**: no Início vale para cartão, botões, cronômetro e topo, que seguem a hora. O menu é de vidro e igual em todas as telas, também no Início
(pedido do usuário): segue o tema e a cor do Perfil, não a hora; no Início, com o tema oposto à hora, fica mais fechado para não mudar de cor. `--vidro` é o quanto cobre o que está atrás. Mexeu nele, nas fotos ou em `--sel`, medir o contraste (mínimo 4,5) no pior ponto:
cartão rolado por cima do braço e do rosto, de dia e de noite, e menu por cima do bloco de destaque da Evolução nas quatro cores e nos dois temas.

**Espaços e letras, em todas as telas** (pedido do usuário): grade de 8, em que espaço, altura e altura de linha são múltiplos de 8, e margem
lateral de 24, com topo e menu. Os itens de uma lista têm a altura do mais alto (`igualarLinhas()`, `--linha`). Para a borda não somar na conta,
cartão usa `outline` e separador usa `box-shadow`; caixa com borda usa espaço interno 7 ou 15. Só quatro tamanhos de letra (72, 28, 16 e 13,
com linhas de 72, 32, 24 e 16) e três pesos (700, 600 e 400); a unidade fica menor e mais clara que o número (`medida()`).

**Layout da Evolução** (mesmo estilo do Início, a pedido do usuário): um bloco azul por aba (`.ini.azul`) e o resto em listas
(`.ini.dia`) de linhas que abrem (`dobra()`; o que está aberto fica em `state.abre`, porque a tela se redesenha sozinha). Progresso =
índice com a curva geral; Treinos = calendário do mês; Medidas = a etapa da meta ou, sem meta, o peso. Em Medidas, anotar, importar
exame e pedir a análise são linhas de "Registrar"; a análise pronta vira cartão próprio. Assunto novo entra como linha, não como cartão.

**Layout do Perfil** (mesmo estilo): o bloco azul tem a pessoa e o treino dela (programa, dias da semana marcados e IA); Saúde e Conta e dados
são listas (`linha()` em `renderPerfil()`), cada linha com a situação atual. Trocou os quadrantes. Pendência fica em amarelo (`falta`).

**Calendário** (`cartaoMesTreinos()`, Evolução, Treinos): um mês por vez (`state.calM`), com a lista só daquele mês. Tocar em um dia
treinado deixa só ele, já aberto, logo abaixo (`state.calD`); tocar de novo volta ao mês. Nada disso é gravado. Dia só de cardio fica azul claro e não entra na conta de treinos. No Início a semana é uma linha.

**Voltar do celular** (`niveis()`, `fecharNivel()`): desfaz um passo por vez e só sai do app no Início. Das telas do menu volta ao Início, não à
tela anterior. Tela nova que entra em `DENTRO` já funciona; o que abre por dentro de uma tela (painel, dia, pergunta) entra em `niveis()`.
O histórico é acertado depois de cada toque e a cada `renderTabs()`; não chamar `history.pushState` em outro lugar.

**Menu flutuante**: encolhe para só ícones ao rolar para baixo. O fundo do item escolhido é uma pílula que desliza como
mola (`PILULAS`, `moverPilula()`), a pedido do usuário; parada para quem pede menos movimento. Os dias do treino e as abas da Evolução usam a mesma. A barra dos
segundos fica acima dele e só aparece no treino com "iniciar descanso ao marcar
a série" ligado (pedido do usuário). Os dois somem com o teclado aberto.

**Usuário**: iniciante, 35 anos, começou a treinar em setembro de 2026. O app
é usado também por outras pessoas — daí os perfis por nome.

**Estímulos distintos**: dentro de um programa, nenhum exercício se repete e,
dentro de cada grupamento, os padrões de movimento são diferentes (dobradiça,
flexão de joelho, extensão de quadril, unilateral, abdução). Ao trocar
exercício, manter essa regra. As três elevações laterais são exceção
deliberada: deltoide lateral só tem um padrão. O core também: "Abdominal
máquina" aparece duas vezes por programa, a pedido do usuário (a academia
não tem gravitron nem os outros aparelhos; core é opcional).

**Ordem dentro do dia**: compostos pesados primeiro (regra original do
usuário); dos acessórios para baixo, agrupados por aparelho para não ficar
indo e voltando na academia. O mapa `APARELHO` alimenta o selo do card.

**Volume**: Full body 4 dias (`masculino`) 78 séries/semana, Glúteos e pernas (`feminino`) 73. Foi avaliado e está
calibrado — não aumentar sem pedido. Pontos baixos conhecidos e aceitos:
panturrilha 4 e deltoide posterior 4.

**Progressão**: manter a carga até bater o topo da faixa de reps E completar
15 dias nela; então subir (pernas +5 kg, peito/costas +2,5 kg, halteres e
isolamento em cabo +2/+2,5 kg) e voltar à base da faixa.

**Relatório**: o índice usa 1RM estimado (Epley), não carga pura, porque
60kg×9 → 60kg×11 é progresso. Usa a última marca e não o recorde, de forma
que queda apareça como queda.

**Anamnese**: perguntas em `ANAMNESE` e cuidados por região de dor em `CUIDADO`
(usa o NOME do exercício), no bloco de dados; avisos em `avisosDe()`. Mudar o id
de pergunta ou opção desconecta a resposta. São dados de saúde: não entram na
cópia automática e não saem do aparelho, salvo no arquivo que a pessoa exporta e na conta, com o aceite.
Programa e séries não mudam pela anamnese; ela só avisa e segura a dica de subir.

**Tela de treino**: ao entrar, todos fechados (pedido do usuário); com alguma série feita, abre onde a pessoa parou. Um exercício aberto por vez, os outros em uma linha; a série
da vez tem − / + e botão largo; ao completar, fecha e abre o próximo (pedido do
usuário). Sem reps, o card fechado mostra "anotar reps". O botão "Próximo"
aparece em exercício completo reaberto. Pensada para uma
mão. "Trocar exercício" é só um ícone, porque é pouco usado (pedido do usuário).
Arrastar para os lados troca o dia (`abaVizinha()`): esquerda vai ao seguinte, direita ao anterior, sem dar a volta na semana. Na Evolução, o mesmo gesto troca
entre Progresso, Treinos e Medidas (menos com medida digitada e não salva).
Não começa na borda da tela, que é o voltar do celular, nem com o teclado aberto. Só o miolo anda: o `#view` corta a sobra,
porque página mais larga que a tela faz topo e menu se mexerem. O selo RIR abre a explicação ao toque (`rirTxt()`).

**Programas** (`PROGRAMAS`, `ORDEM_PROG`, `renderProg()`): sete, escolhidos ao criar o nome e trocáveis em "Programa de
treino". A troca só muda `tw1:prog:<nome>`; histórico, dias e trocas fixas ficam, e voltar recupera tudo. A chave
do programa e os ids dos treinos nunca mudam (`masculino` aparece como "Full body 4 dias"), e id novo não repete o de
outro programa, porque está na chave do histórico. Os novos têm de 57 a 73 séries por semana com os dias padrão;
com mais dias o app encurta os treinos. Só o ABCDE, avançado, trabalha cada grupo uma vez por semana. O 5×5 ficou de fora: repete exercício e sobe
carga a cada treino, contra as regras daqui.

**Troca de exercício** (`tw1:exs:<nome>`): camada por cima de `PROGRAMAS`, que
nunca muda; "só hoje" ou fixa. Só oferece o mesmo grupamento e nada que já esteja
no treino do dia. `WORKOUTS` já vem com as trocas aplicadas.

**Dias de treino** (`tw1:dias:<nome>`): 1 a 7. Com 4, cada treino tem seu dia; com
outro número é rodízio (entra o que está há mais tempo sem fazer). Acima de 4, as
séries por treino caem (`seriesNaSemana`) para não estourar o volume calibrado.
Na tela os treinos têm o nome do dia (SEG, TER...); `A1`, `B1`... são só o id
interno, usado na chave do histórico: não mudar.

**Anotação e descanso** (`tw1:nota:<nome>`, `tw1:desc:<nome>`): por NOME do exercício.
A anotação está oculta a pedido do usuário (`MOSTRAR_NOTA`); os dados ficam guardados.
O descanso sugerido está em `DESCANSO`, no bloco de dados (sem entrada = 90 s); o
tempo que a pessoa toca na barra passa a valer para aquele exercício.

**Lembrete de cópia** (`tw1:copia`, por aparelho): no Início, a cada 14 dias sem
salvar; "Depois" adia 5. No celular a cópia abre o compartilhar, como `.txt` se o
aparelho não aceitar `.json`; cancelar não conta como salvo.

**Lembretes** (`LEMBRETE`, `cartaoLembrete()`): no Início, peso a cada 7 dias (salva ali mesmo) e exame a cada 30. Só para quem já
registrou um; depois de 56 e 90 dias sem registro, param sozinhos. Gestante não recebe nenhum, menor de 18 não recebe o de
peso. São avisos dentro do app, não notificação do celular. Com a conta em dia vêm antes da cópia; sem conta, a cópia vem primeiro.

**Suplementos** (`tw1:sup:<nome>`): `calcSup()` faz a conta por peso, objetivo e comida;
as referências das doses estão ao lado de `SUPLEMENTOS`. Rim, fígado, gestação,
amamentação e menor de 18 não recebem quantidade; pressão, coração ou sintoma no
esforço bloqueiam a cafeína. É dado de saúde, com as regras da anamnese. A IA só
comenta: a dose vem sempre do app e `regras.js` corta frase da IA com quantidade.

**Peso e medidas** (`tw1:med:<nome>`, aba Medidas da Evolução): um registro por dia, com as
regras da anamnese (dado de saúde, fora da cópia automática). Sem cor de bom ou ruim: subir
ou descer depende do objetivo. Salvar o peso mais recente atualiza o peso dos suplementos.
A bioimpedância usa o mesmo registro (campos marcados em `MEDIDAS`) e aceita data passada.

**Importar exame** (`cartaoExame()`, `servidor/exame.js`): o PDF ou a foto vai ao servidor, que chama a OpenAI
(HTTP direto, como no MarcouBem) e devolve só números; eles entram no formulário e só a pessoa salva. Campo novo
do exame: em `MEDIDAS` e em `CAMPOS`, com o mesmo id. O arquivo vai inteiro, com o nome impresso nele, por isso
há um aceite próprio (`exok` em `tw1:med:`). `conferir()` descarta número fora da faixa e gordura que não bate com o peso.
Sem `OPENAI_API_KEY` no servidor, `/saude` responde `exame:false` e o cartão some. Conta no mesmo limite diário da análise.
Um arquivo por mês do exame, a pedido do usuário (`mesOcupado()`): exames de outros meses entram à vontade, mês que já tem exame é
recusado ao ler e ao salvar. Apagar o registro libera; digitar à mão continua livre. A trava é da tela.

**Análise do mês** (`cartaoMes()`, `pedidoMes()`, `servidor/mes.js`): cruza os exames com a anamnese e os treinos do
período (do exame anterior até este; com um exame só, 30 dias). As contas são do app e do servidor; a IA só explica e
propõe até 3 focos. `RUIDO` diz qual diferença cabe na variação do aparelho. `filtrarMes()` corta frase com número que
não veio do app, dose, caloria e doença, e tira treino e cardio de quem está sem liberação. O aviso da gordura visceral
(nível 10 ou mais) é do app, não da IA. Aceite próprio (`mesok`, hoje 3: dado novo no envio pede aceite de novo, subindo o
número); só a última análise fica guardada, em `tw1:med:`. A meta vai com a conclusão pronta (`metaIA()`, `SITUACAO`) e a cintura
com a diferença (`cinturaIA()`, mínimo de 14 dias entre medidas): a IA explica, não conclui, não propõe outra meta e não prevê
prazo (`PRAZO`). Sem liberação médica, menor de 18 ou gestante, a meta não vai.

**Cardio** (`tw1:cardio:<nome>`, `cartaoCardio()`): anotado no Início, em uma linha que abre, e listado em Evolução, Treinos, onde se
apaga. O usuário não costuma fazer cardio: é discreto e sem cobrança, não virar lembrete. A meta (`metaCardio()`) é conta do app: 30 min
por semana, +15 na semana cumprida (até 150), −15 na semana sem nada; não aparece para menor de 18 nem sem liberação médica.
Não conta como treino na sequência nem na semana. Conta como treino para a privacidade: sobe para a conta sem o aceite de saúde.

**Meta por etapas** (`cartaoMeta()`, `etapaPara()`, `situacaoMeta()`): conta do app, sem IA. Uma etapa por vez, de 5% do
peso, a 0,5 kg por semana; não mostra o total a perder, que desanima. A previsão usa as pesagens das últimas 6 semanas e só
aparece com 14 dias delas. Não é oferecida a menor de 18, gestante, sem liberação médica, com IMC perto de 25 ou com menos
de 22% de gordura. Peso parado com gordura caindo no exame conta como progresso. Guardada em `tw1:med:` (`meta`, `etapas`, `alt`).

**Fase de adaptação** (`tw1:adap:<nome>`): 3 semanas com no máximo 2 séries por
exercício, só na tela (`treinosComTrocas()`); o programa não muda. Oferecida no Início a
quem está começando; liga e desliga em Dias de treino.

**Aquecimento e resumo**: o aquecimento aparece só no primeiro exercício pesado do dia e
não conta como série. O resumo do fim (`resumoTreino()`) compara pela melhor série (1RM
estimado); a duração usa `i` e `f` da sessão, que sessões antigas não têm.

**Personal com IA** (`servidor/`, Node + SDK oficial): a chave fica só no servidor.
`servidor/regras.js` confere cada sugestão (opção oferecida, um passo de carga, dor,
liberação médica) e nada muda sem a pessoa aceitar. O pedido vai sem o nome da
pessoa e sem o nome dos remédios. No app, `IA_URL` vazio esconde a IA; em
localhost usa a porta 8350. `cd servidor && npm test` usa uma API simulada. Rodar:
copiar `.env.example` para `.env` e `npm start`. Na VPS é o serviço `ia` (perfil `ia` do compose), com a
chave em `/opt/treino/ia.env`; no endereço oficial a IA só aparece se `/api/ia/saude` responder (`ligarIA()`).
Quem está com a conta aberta usa a IA sem código: o serviço `ia` confere o cookie em `contas` (`contaAberta()`,
`TREINO_CONTAS`), com o limite diário por conta. O código fica para quem não tem conta e é pedido uma vez por aparelho.
`tw1:iacod` (código de acesso) nunca sai do aparelho; `tw1:ia:` fica fora da cópia
automática.

**Conta** (`CONTA_ON`, `servidor/contas.js`, `/api/conta`): celular e senha, com convite e código de
recuperação; CPF ficou de fora de propósito. O acesso é cookie HttpOnly, por isso a API fica no mesmo endereço
do app. `tw1:contas` liga perfil a conta e `tw1:conectado` diz qual está aberta; os dois não saem do
aparelho. A trava é da tela: os treinos continuam também no aparelho. Quem não tem
conta segue usando só o nome. `sw.js` não toca em `/api/`. Serviços: `bash servidor/vps/servidor.sh`; convite:
`docker compose exec contas node contas.js convite "Nome"` em `/opt/treino`.

**Sincronização** (`sincronizar()`, rota `/api/conta/sincronizar`, `tw1:sync:<nome>`): o aparelho é a base e a
conta guarda uma cópia. Sobem treinos, programa, dias, trocas fixas, descanso, anotações, adaptação e cardio; IA não
sobe, e a lista é conferida nos dois lados (`VAI_CONTA` e `CHAVE`). Dado que falta no aparelho
nunca apaga na conta: quem apaga de propósito chama `apagouDaConta()`, e o servidor guarda por 30 dias (`contas.js
voltar TEL`). Mudou nos dois lados: o servidor recusa e o app une série por série (concluída ganha de preenchida,
que ganha de vazia). Gravar por `LS.set` já agenda o envio; chave nova que deva subir entra nas duas listas e no
`LS.aviso`, e `VER_SYNC` sobe (senão o aparelho que estava na versão antiga nunca a recebe); publicar o servidor antes do app. O banco tem cópia diária na própria VPS (`dados/contas/copias`, 7 dias).

**Dados de saúde na conta** (`blocoSaude()`, `SAUDE`, rota `/api/conta/saude`): anamnese, suplementos e medidas (com exames
e meta) só sobem com aceite próprio, pedido em Perfil, Conta. O aceite é da conta (tabela `saude`) e vale em todos os aparelhos;
sem ele o servidor ignora esses itens. Desligar esvazia na hora o que está no servidor (some das cópias diárias em 7 dias) e
não apaga nada nos aparelhos: um nulo do servidor nunca apaga dado de saúde. Apagar no app sobe como valor com `apagada`.
Medidas se unem por dia (`unirSaude()`); na meta vale quem mexeu por último (`mt`). A análise do mês e os aceites da IA
(`mes`, `exok`, `mesok`) ficam no aparelho. O "Agora não" da anamnese não sobe, para não cobrir respostas de outro aparelho.
A tela mostra o que está na conta e o que não chegou (`estadoSaude()`): aceitar em aparelho vazio não guarda nada, e o usuário já
se confundiu com isso. Respostas em outro nome sem conta, no mesmo aparelho, podem ser trazidas (`trazerSaude()`).
Página aberta há horas recarrega sozinha ao voltar para ela, se há versão nova (`verVersao()`), só no Início e no Perfil.

**Editar dados** (`renderDados()`): nome, celular e senha; o programa abre `renderProg()`. `renomearPerfil()` move todas as chaves do
nome, copiando antes de apagar; chave nova por pessoa precisa seguir `tw1:<tipo>:<nome>`, senão fica para trás.
Trocar o celular pede a senha.

**Mudança de endereço** (`MUDANCA`, `mudarEndereco()`, `receberTreinos()`): o localStorage é preso ao
endereço, então o antigo manda uma cópia para o novo entre janelas (postMessage), sem servidor.
Não apaga nada no antigo e pode repetir. Se o celular abrir na mesma janela, sobra a cópia em
arquivo. Nome igual com outra maiúscula é a mesma pessoa (`nomeAqui()`): sem isso os treinos chegavam e
ficavam sem perfil que os mostrasse; `acharEscondidos()` conserta quem já passou por isso. Não redirecionar nem desligar o endereço antigo enquanto houver gente sem trazer.

## Invariantes — quebrar isso estraga dados de verdade

1. **Histórico é indexado pelo NOME do exercício.** Renomear exercício no
   bloco de dados desconecta o histórico dele. Reordenar é seguro.
2. **Chaves do localStorage são versionadas** (`SCHEMA`). Mudança de formato
   só dentro de `migrarSchema()`, que tira cópia antes.
3. **A cópia automática (`tw1:backup`) nunca é sobrescrita por um conjunto
   menor** do que o que ela guarda. Não afrouxar essa checagem.
4. **`sw.js` serve a página pela rede primeiro**, com cache de reserva. Não
   voltar para cache-first: já causou o app ficar dias mostrando versão
   velha. Ao mexer no `sw.js`, trocar o número de `CACHE`.
5. Publicar versão nova **não** apaga treino: `localStorage` e cache do
   service worker são armazenamentos separados.

## Como trabalhar aqui

- Testar no navegador em 390px de largura antes de publicar; o app é para uso
  com uma mão, em pé, na academia.
- Depois de publicar, conferir nos dois endereços que a mudança subiu
  (o Pages demora ~1 min).
- Avisar quando um desenho ou uma decisão de treino não ficar boa, em vez de
  entregar algo confuso — foi assim que o hack squat foi refeito três vezes.

## Pendências combinadas e não feitas

- Subir panturrilha de 4 para 6 séries e deltoide posterior de 4 para 6.
