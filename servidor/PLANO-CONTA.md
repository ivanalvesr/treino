# Plano: conta com telefone e senha

Situação em 28/12/2026: etapas 1, 2 e 4 no ar em treino.vexlura.com.br. Etapa 3 (sincronização) pronta e testada
neste computador, **ainda não publicada**, sem a parte de saúde. A cópia do banco fica só na própria VPS.

## O que muda para quem usa

1. Abre o app, digita telefone e senha, e o histórico aparece, em qualquer celular.
2. O treino continua funcionando sem internet. O que foi marcado sobe quando o sinal volta.
3. Perder ou trocar de celular não apaga mais o histórico.
4. Quem já usa cria a conta e leva junto os treinos que estão no aparelho.

## Decisões suas

Cada uma já tem uma sugestão e só precisa de resposta antes da etapa indicada.

| # | Pergunta | Sugestão | Antes da |
|---|---|---|---|
| 1 | Quem pode criar conta? | Só com **convite**: um código por pessoa, que você entrega | Etapa 1 |
| 2 | Como recuperar a senha? | **Código de recuperação** mostrado no cadastro. Se perder os dois, você confirma quem é e gera um acesso novo | Etapa 1 |
| 3 | Onde hospedar? | Sua VPS, em um subdomínio só para isso | Etapa 4 |
| 4 | Pode usar sem conta? | Sim, em um botão discreto "Usar só neste aparelho" | Etapa 2 |
| 5 | Onde fica o código do servidor? | Repositório **privado** à parte. O do app é público | Etapa 4 |

**Por que convite:** sem SMS, o servidor não tem como saber se o telefone é mesmo da
pessoa. Sem convite, qualquer um poderia cadastrar o número de outra pessoa. SMS ou
WhatsApp resolveriam, mas exigem contratar um serviço pago por mensagem. Dá para
acrescentar depois sem refazer o resto.

## Cadastro e entrada

- **Cadastro:** convite, telefone, senha (8 caracteres ou mais) e nome. No fim, o app
  mostra o código de recuperação uma única vez, com botão para copiar.
- **Telefone:** guardado sempre no mesmo formato (`+55` + DDD + número). Digitar com ou
  sem parênteses dá na mesma. É só a identificação da conta, não um contato para mensagens.
- **Entrada:** telefone e senha. O aparelho fica conectado; não pede de novo a cada treino.
- **Erro de entrada:** sempre a mesma mensagem, para não revelar quem tem conta.
- **Trocar a senha** desconecta os outros aparelhos.
- **Trocar de telefone:** pede a senha e mantém o histórico, porque ele fica ligado a um
  número interno da conta, não ao telefone.
- **Sair:** pergunta se apaga os dados deste aparelho. O padrão é manter. Só oferece
  apagar depois que tudo já subiu.

## Levar os treinos que já existem

O histórico atual fica preso ao **nome do perfil**. Por isso:

1. Ao criar a conta em um aparelho com perfis, o app pergunta: "Qual destes é você?".
2. Só o perfil escolhido é ligado à conta. Os outros nomes continuam como estão, e nunca
   sobem com a conta de outra pessoa.
3. O app tira a cópia de segurança e **envia uma cópia**. Nada é renomeado ou apagado.
4. No fim, compara a quantidade de treinos do aparelho e do servidor e mostra o resultado.

## Sincronização

O aparelho continua sendo a base do app; o servidor guarda uma cópia e distribui.

| Dado | Vai para a conta? |
|---|---|
| Treinos feitos, programa, dias, trocas fixas, descanso, anotações, adaptação | Sim |
| Anamnese, suplementos, peso, medidas e bioimpedância | Só com autorização à parte |
| Análise da IA, código da IA, tema, troca "só hoje", cópia automática | Não |

**Regras para não perder treino:**

- Aparelho vazio **nunca** apaga o que está no servidor. Falta de dado não é ordem de apagar.
- Só apaga quando a pessoa manda apagar, e o servidor guarda o apagado por 30 dias.
- Mesmo treino mexido em dois aparelhos: une série por série. Série preenchida ganha da
  vazia; se as duas têm valor, vale a do treino salvo por último.
- Medidas e anotações: une por dia e por exercício, como `importarJSON()` já faz hoje.
- Falha de rede nunca trava a tela de treino.

## Segurança e privacidade

- Senha e código de recuperação guardados embaralhados (`scrypt`), impossíveis de ler de volta.
- Limite de tentativas por telefone e por endereço de internet.
- O acesso do aparelho é um código aleatório, com validade; no servidor fica só o resumo dele.
- Tudo por HTTPS. Sem isso o app publicado nem consegue chamar o servidor.
- Dados de saúde cifrados no banco, com a chave fora dele.
- Registros do servidor sem telefone, senha ou conteúdo.
- Autorização de saúde separada, que pode ser retirada: ao retirar, o servidor apaga essa parte.
- "Baixar meus dados" e "Apagar minha conta" dentro do app.
- CPF não é pedido.

Dado de saúde é "dado pessoal sensível" na LGPD. Você passa a ser responsável pelos dados
de quem usar o app. Antes de abrir para gente de fora do seu círculo, vale mostrar o texto
de privacidade a um advogado.

## Etapas

Cada etapa termina com algo para você ver. Nada passa para a próxima sem o seu OK.

1. **Servidor de contas, neste computador.** Cadastro, entrada, recuperação, sair e apagar
   conta, com testes automáticos. *Pronto quando* os testes passarem, inclusive os de
   tentativa repetida e de uma conta tentando ler a outra.
2. **Telas no app.** Cadastro, entrada, recuperação e "Qual destes é você?". Fica escondido
   no app publicado enquanto não houver servidor, como a IA. *Pronto quando* funcionar em
   390 px, nos dois temas.
3. **Sincronização.** Envio, recebimento, união, uso sem internet e autorização de saúde.
   *Pronto quando* dois navegadores com o mesmo histórico, um deles sem internet, terminarem
   iguais e sem perder nenhuma série.
4. **Hospedagem. Só com o seu OK.** Subdomínio, HTTPS, serviço separado do que já roda na
   VPS, e cópia diária do banco. *Pronto quando* uma cópia for restaurada de verdade.
5. **Uso só por você** por uma ou duas semanas, com o histórico real. Salve antes uma cópia
   em arquivo.
6. **Convites para as outras pessoas.**

Se algo der errado nas etapas 5 ou 6, basta esvaziar o endereço do servidor no app: ele
volta a funcionar só no aparelho, com os treinos que já estavam ali.

## O que vou precisar de você na etapa 4

- O domínio e quem administra o DNS.
- Como entro na VPS, ou se você prefere rodar os comandos que eu escrever.
- O que já roda nela, para não atrapalhar.
- Onde guardar a cópia diária, de preferência fora da própria VPS.

Senhas e chaves você digita direto no lugar; não precisam passar pela conversa.

## Notas técnicas

- **Base:** Node, junto do servidor da IA, em arquivo próprio. Banco SQLite (`node:sqlite`,
  já vem no Node). Conferir a versão do Node na VPS: a mínima do projeto hoje é a 20, que não
  tem esse módulo.
- **Tabelas:** `contas` (id, telefone, senha, recuperação, nome, autorização de saúde),
  `acessos` (resumo do código, conta, validade), `convites`, `dados` (conta, chave, valor,
  revisão, apagado em).
- **Chamadas:** `POST /conta/criar`, `/entrar`, `/recuperar`, `/sair`, `/senha`, `/apagar`;
  `POST /dados/sincronizar` com a última revisão vista e o que mudou.
- **No aparelho:** chaves novas `tw1:conta:<nome>` e `tw1:sync:<nome>`. As chaves atuais não
  mudam, então `SCHEMA` continua 2.
- **Atenção em `chavesDados()`:** hoje só exclui `backup` e `iacod`. O código de acesso da
  conta tem de ser excluído também, ou sairia no arquivo exportado e na cópia automática.
- **`importarJSON()`:** separar a parte que une os dados para usar também na sincronização.
  Para treino repetido ela troca o treino inteiro pelo mais recente; a união por série é nova.
- **Sem data hoje:** `tw1:prog:` não guarda quando mudou. A revisão do servidor resolve isso,
  sem depender do relógio do celular.
- **Apagar:** zerar a sessão de hoje e apagar o histórico hoje removem as chaves na hora; passam
  a deixar uma marca de apagado. Remover um nome do aparelho não apaga a conta.
- **`sw.js`:** já ignora outros endereços, então as chamadas ao servidor não vão para o cache.
- **`tw1:exs:`** guarda as trocas fixas e as de hoje na mesma chave: subir só a parte `fixas`.
- **IA:** com a conta pronta, o código de acesso da IA pode dar lugar ao login.
- **CLAUDE.md:** hoje diz que dado de saúde não sai do aparelho. Atualizar na etapa 3.
