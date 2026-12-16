# Footballer+ — Arquitetura do MVP

Documento de arquitetura do produto mínimo viável. Define o problema que esta versão resolve, as entidades do domínio, o que cada perfil pode e não pode fazer, e as regras que a implementação deve respeitar.

As especificações de funcionalidade partem daqui. Uma especificação pode detalhar um fluxo. Não pode criar entidade, permissão ou formato de competição que este documento não preveja.

## 1. Problema e objetivo

No futebol amador, o desempenho do atleta quase nunca fica registrado de forma estruturada e duradoura. Equipes e técnicos dependem de indicação pessoal e de redes sociais para encontrar reforços. O atleta não tem um histórico que comprove a trajetória dele.

O Footballer+ reúne, num único ambiente, a gestão da competição, a súmula digital, a avaliação do técnico e o perfil esportivo do atleta. O perfil pertence ao atleta, não a um time nem a um campeonato. Gols, assistências, partidas, notas e conquistas acumulam entre competições e entre clubes.

Esta versão entrega o ciclo inteiro de uma competição de futsal, da abertura do campeonato à descoberta do atleta por um técnico de fora dela. Não entrega uma plataforma ampla com módulos pela metade.

## 2. Escopo desta versão

Dentro do MVP:

- três perfis de uso, escolhidos no cadastro: organizador, técnico e atleta;
- um perfil de operação da plataforma, o administrador, que não aparece no cadastro;
- campeonato no formato de liga, em turno único;
- inscrição de times, com aprovação do organizador;
- geração automática da tabela e das partidas;
- súmula digital preenchida pelo organizador;
- nota da partida calculada a partir dos eventos da súmula, com pesos por posição;
- avaliação individual do técnico depois do jogo;
- perfil esportivo persistente, conquistas, feed de atividades e cards para redes sociais;
- descoberta de atletas, técnicos, times e campeonatos.

Fora do MVP, mesmo que o modelo de dados reserve o valor para não impedir uma versão seguinte:

- mata-mata;
- turno e returno;
- futebol de campo e outras modalidades;
- fotos, vídeos, logos e foto de perfil;
- publicação livre de conteúdo pelo atleta;
- mais de uma pessoa administrando o mesmo campeonato;
- separação entre quem administra o clube e quem treina o elenco;
- processamento assíncrono da súmula.

## 3. Princípio que organiza as permissões

O dado oficial da partida tem uma origem só: a súmula do organizador daquele campeonato. O técnico complementa com a leitura qualitativa. O atleta consulta e divulga. Nenhum dos três altera o número que o outro é responsável por produzir.

A autorização vale no servidor. Esconder um botão na interface não é permissão.

## 4. Perfis

Cada conta tem um papel principal. O administrador não é uma opção de cadastro. A primeira conta de administrador é concedida por quem opera a plataforma. Um usuário comum não se promove.

### 4.1 Organizador

O organizador é a pessoa ou a entidade que conduz a competição. Nesta versão, uma conta basta para criar o campeonato, aprovar inscrições, montar a tabela e enviar as súmulas.

Pode:

- criar campeonato, definir nome, local, período, descrição e formato de liga em turno único;
- receber inscrições de times e aprová-las ou recusá-las;
- iniciar o campeonato, o que gera as rodadas e os confrontos uma única vez;
- definir data, horário e local das partidas ainda não finalizadas;
- preencher a súmula: placar, quem jogou, gols, assistências, cartões e um destaque da partida;
- encerrar o campeonato e indicar o melhor jogador da competição, entre quem atuou nela;
- cancelar o campeonato.

Não pode:

- lançar súmula de campeonato que não é dele;
- iniciar a competição com menos de dois times aprovados;
- lançar súmula fora do campeonato em andamento;
- editar uma partida já finalizada;
- escolher o campeão da liga à mão — o campeão é o primeiro da tabela;
- avaliar atletas no lugar do técnico;
- alterar a estatística de carreira de um atleta por fora da súmula;
- convidar colaboradores com acesso administrativo ao mesmo campeonato.

### 4.2 Técnico

O técnico conduz um time. Nesta versão ele também faz a parte administrativa do clube: cria a equipe e a inscreve em campeonatos. A separação entre gestão do clube e função técnica fica para uma versão seguinte.

Pode:

- criar e editar o próprio time, inclusive as cores da identidade visual;
- convidar atletas, remover quem sai do elenco e inscrever o time em campeonatos;
- depois de uma partida finalizada do seu time, avaliar individualmente quem jogou, em critérios técnico, tático, físico e de jogo coletivo;
- buscar atletas, técnicos, times e campeonatos;
- consultar o perfil público de um atleta e convidá-lo, com uma mensagem, quando ele ainda não está no elenco.

Não pode:

- preencher ou corrigir a súmula oficial;
- avaliar atleta de outro time, nem atleta que não atuou naquela partida;
- alterar a nota calculada pela súmula;
- mudar identidade, elenco ou inscrição de um time que não é dele;
- enviar um segundo convite pendente para o mesmo atleta no mesmo time;
- aprovar a própria inscrição num campeonato.

### 4.3 Atleta

O atleta é o centro da plataforma e não é a fonte dos números do próprio desempenho. O histórico só é confiável porque nasce fora dele.

Pode:

- completar o perfil esportivo: posição, pé dominante, altura e se está disponível para convites;
- aceitar ou recusar convite de time;
- acompanhar partidas, estatísticas acumuladas, notas, conquistas, avaliações recebidas e a linha do tempo do perfil;
- gerar cards de uma partida, do clube atual e das estatísticas acumuladas, para compartilhar ou baixar.

Não pode:

- lançar gol, assistência, cartão, placar ou destaque;
- editar a súmula, a nota da partida ou a avaliação do técnico;
- apagar histórico ao trocar de time ou de campeonato;
- publicar foto ou vídeo da partida;
- convidar a si mesmo para um elenco, nem inscrever um time num campeonato.

### 4.4 Administrador da plataforma

O administrador opera o sistema. Não produz o dado esportivo.

Pode:

- ver totais de usuários e de campeonatos;
- consultar e corrigir o cadastro de um usuário;
- redefinir a senha de um usuário;
- desativar e reativar uma conta;
- corrigir dados básicos de um campeonato e cancelar competição que não será realizada.

Não pode:

- ser escolhido no cadastro público;
- promover a própria conta, retirar o próprio papel de administrador ou desativar a si mesmo;
- reescrever súmula, classificação, estatística de carreira, conquista ou premiação;
- usar o painel para gravar dado inconsistente com as regras deste documento.

Uma conta desativada não entra na plataforma.

## 5. Entidades

A conta é separada dos papéis esportivos. O mesmo usuário tem no máximo um perfil de atleta e no máximo um perfil de técnico. O time aponta para o perfil do técnico, não para a conta. Elenco, convite, estatística e evento de partida apontam para o perfil do atleta, não para a conta.

| Entidade | O que é | O que não é |
|---|---|---|
| Usuário | Conta: e-mail, nome de usuário, senha, data de nascimento, cidade, estado e apresentação | O histórico esportivo |
| Perfil de atleta | Identidade esportiva: posição, pé, altura e disponibilidade para convites | Um cadastro por time |
| Perfil de técnico | Identidade de quem treina, ligada à conta | A súmula |
| Organizador | Quem é dono dos campeonatos daquela conta | Um grupo de colaboradores |
| Time | Clube: nome, praça, descrição, cores, dono e técnico | Um elenco sem histórico de quem já saiu |
| Elenco | Vínculo do atleta com o time, com entrada e saída | Apagar o atleta para "tirá-lo" do clube |
| Convite | Pedido do time para o atleta, com estado pendente, aceito ou recusado | Inscrição do time no campeonato |
| Inscrição | Pedido do time para entrar num campeonato | Vaga automática |
| Campeonato | Competição de um organizador, com formato, estado e praça | Uma partida isolada |
| Rodada | Uma rodada da liga, gerada na largada | Calendário editável à mão antes de existir confronto |
| Partida | Confronto entre dois times do campeonato | Jogo amistoso fora de competição |
| Evento da partida | Gol, cartão amarelo ou cartão vermelho, com minuto e atleta | Assistência como evento próprio |
| Estatística da partida | Linha do atleta naquele jogo: atuou ou não, gols, assistências, cartões, destaque e nota | A carreira inteira |
| Avaliação da partida | Cabeçalho da avaliação do técnico naquele jogo | A nota calculada pela súmula |
| Avaliação do atleta | Notas técnica, tática, física, coletiva e geral, dadas pelo técnico | Autodeclaração do atleta |
| Estatística de carreira | Totais e médias do atleta, acumulados entre competições | Números de um campeonato só |
| Conquista | Reconhecimento gerado por uma atuação | Selo criado pelo atleta |
| Experiência pós-partida | Registro de que o atleta já viu o resumo daquele jogo | Uma segunda súmula |
| Item de feed | Fato da competição publicado pela plataforma | Post escrito pelo usuário |
| Premiação | Artilheiro, líder de assistências e melhor jogador, ao encerrar o campeonato | O título de campeão, que fica no campeonato e no time |
| Título do time | Campeonato vencido por aquele clube | Premiação individual |

Posições válidas: goleiro, fixo, ala esquerda, ala direita e pivô. Ala esquerda e ala direita usam a mesma coluna de pesos. A interface mostra o rótulo em português. O armazenamento guarda o valor da posição, não o rótulo traduzido.

Assistência não é um tipo de evento. O gol pode apontar o atleta que assistiu. Sem esse vínculo, a assistência não entra na conta.

## 6. Relações

```mermaid
erDiagram
  USUARIO ||--o| PERFIL_ATLETA : possui
  USUARIO ||--o| PERFIL_TECNICO : possui
  USUARIO ||--o| ORGANIZADOR : possui
  PERFIL_TECNICO ||--o{ TIME : conduz
  TIME ||--o{ ELENCO : reune
  PERFIL_ATLETA ||--o{ ELENCO : integra
  TIME ||--o{ CONVITE : envia
  PERFIL_ATLETA ||--o{ CONVITE : recebe
  ORGANIZADOR ||--o{ CAMPEONATO : conduz
  TIME ||--o{ INSCRICAO : solicita
  CAMPEONATO ||--o{ INSCRICAO : recebe
  CAMPEONATO ||--o{ RODADA : gera
  RODADA ||--o{ PARTIDA : contem
  PARTIDA ||--o{ ESTATISTICA_PARTIDA : registra
  PERFIL_ATLETA ||--|| ESTATISTICA_CARREIRA : acumula
```

Regras de vínculo:

- só inscrição aprovada entra na tabela, nos confrontos e na pontuação;
- aceitar convite cria ou reativa o vínculo no elenco, na mesma operação;
- sair do elenco preenche a data de saída e preserva a passagem pelo clube;
- um atleta não enfrenta o próprio time, e um time não joga contra si;
- evento de partida só envolve atleta de um dos dois lados;
- há no máximo um destaque por partida;
- a soma dos gols lançados como evento fecha com os gols da súmula e com o placar; cartões seguem a mesma conferência.

## 7. Ciclo da competição

O campeonato nasce previsto. A passagem é uma só, neste ordem:

1. Previsto. Aceita inscrição. Não aceita súmula.
2. Em andamento. A largada gera os confrontos e marca o início. A súmula passa a ser aceita.
3. Encerrado. O campeão, o título do time e as premiações individuais ficam gravados. Nada mais entra.
4. Cancelado, a partir de previsto ou em andamento. Partidas sem resultado são canceladas junto. Partida já finalizada não reabre.

A liga em turno único gera cada par de times uma vez. Para N times aprovados, o número de partidas é N × (N − 1) / 2. Os confrontos nascem sem data e sem local. O organizador agenda depois. Largar de novo não duplica rodada nem partida.

A tabela não fica armazenada como segunda fonte. Ela é calculada a partir das partidas finalizadas daquele campeonato, e só daquele. Pontos: vitória 3, empate 1, derrota 0. A ordem é: mais pontos, melhor saldo, mais gols marcados, menos cartões. Times ainda empatados permanecem empatados. Não há critério extra nesta versão.

No encerramento da liga, o campeão é o primeiro dessa tabela. O organizador confirma em cima da tabela pronta. Não digita o vencedor. Artilheiro e líder de assistências são calculados. O melhor jogador é escolha do organizador, entre quem atuou em ao menos uma partida finalizada da competição. Encerrar de novo não cria segundo título nem segunda premiação.

## 8. Súmula e o que ela produz

A finalização da partida é o ponto crítico do sistema. Dela dependem a estatística individual, a avaliação que o técnico ainda vai preencher, a conquista, o feed e o card.

Tudo isso ocorre na mesma transação:

1. a partida passa a finalizada, com o placar; se a data estava vazia, ela é preenchida nesse momento;
2. nasce uma linha de estatística para cada atleta com vínculo nos dois times, não só para quem veio no corpo da súmula; quem ficou de fora fica marcado como não atuou, com zeros;
3. a nota da partida, as conquistas e o resumo pós-jogo são gerados para quem atuou;
4. a carreira só incrementa quando aquela linha de estatística acaba de nascer;
5. os itens de feed da partida são gravados com chave que impede duplicata;
6. ficam pendentes a avaliação do técnico de cada lado e os eventos da súmula.

Se qualquer etapa falha, nada fica gravado. Reenviar a mesma súmula não duplica registro. Enviar outra súmula para partida já finalizada é conflito. Partida cancelada não recebe súmula.

Quem não atuou não ganha nota, não ganha conquista e não aumenta o número de partidas da carreira.

A avaliação do técnico não entra nessa transação como nota preenchida. A súmula apenas abre a avaliação pendente. O técnico envia depois. A média geral da avaliação é a média dos quatro critérios. Enquanto ele não envia, as notas individuais ficam vazias.

## 9. Nota por posição

A nota devolve ao atleta um reconhecimento imediato depois da súmula. No futsal, o pivô finaliza com frequência. O goleiro pode decidir uma partida sem gol e sem assistência. Uma soma única desses eventos faria a progressão acompanhar só quem finaliza.

A nota parte de 6,0 para as quatro funções. A mesma ação pesa mais quando foge do que aquela posição produz com frequência. O bônus por não sofrer gols abre caminho para quem joga longe do gol adversário. Os números abaixo são a escala inicial desta versão. Podem ser recalibrados quando houver histórico bastante. Não são média de um campeonato real.

| Ação | Goleiro | Fixo | Ala | Pivô |
|---|---:|---:|---:|---:|
| Nota inicial | 6,0 | 6,0 | 6,0 | 6,0 |
| Gol | +2,5 | +1,5 | +1,0 | +0,8 |
| Assistência | +1,2 | +1,0 | +0,8 | +0,7 |
| Não sofrer gols | +1,5 | +1,0 | +0,4 | 0,0 |
| Destaque da partida | +1,0 | +1,0 | +1,0 | +1,0 |
| Cartão amarelo | −0,4 | −0,3 | −0,3 | −0,3 |
| Cartão vermelho | −1,5 | −1,5 | −1,5 | −1,5 |

A soma fica entre 0,0 e 10,0 depois de todos os termos. Sem esse teto, um goleiro com gol, assistência, sem sofrer gols e destaque passaria de 10. Não sofrer gols vale para quem atuou quando o placar do adversário é 0, no time A ou no time B. Posição vazia ou não reconhecida usa a coluna Ala, e a finalização segue. A nota nasce com a linha da súmula. Reenviar a mesma súmula não recalcula a nota já gravada.

A média exibida no perfil e na descoberta é a média acumulada na carreira. A interface não recalcula essa média a partir de um recorte de partidas.

A avaliação do técnico não substitui essa nota e não entra na mesma conta. As duas convivem no perfil: uma descreve o que a súmula registrou; a outra, a leitura de quem treina.

## 10. Conquistas, feed e cards

Conquista é consequência da súmula, não uma ação do atleta. Só existe para quem atuou. Nesta versão, uma atuação pode gerar:

- destaque da partida;
- atuação de elite, quando a nota chega a 9,0;
- boa atuação, quando a nota chega a 8,0 e não chega a 9,0;
- hat-trick, com 3 gols ou mais; abaixo disso, o reconhecimento é de gols na partida, até 2;
- garçom, com 2 assistências ou mais; com uma, o reconhecimento é de participação em gol;
- jogo sem sofrer gols, quando a nota chega a 8,0 e o adversário não marca;
- partida limpa, sem cartão e com nota de pelo menos 7,0;
- acima da própria média, quando a nota da partida supera a média que o atleta tinha antes dela;
- vitória.

O perfil lista todas. O feed global, entre hat-trick, garçom, atuação de elite e jogo sem sofrer gols, publica só a de maior prioridade, nessa ordem. O feed também publica resultado, campeão, artilheiro, líder de assistências e melhor jogador. Ele lê fatos já gravados. Não varre partidas na hora, e o usuário não escreve nele.

O card é montado no navegador, a partir dos dados já registrados. Não depende de serviço externo de imagem. A identidade do time no card são as cores escolhidas pelo técnico. O atleta aparece pelas iniciais. Sem cor definida, o card continua legível.

## 11. Descoberta

A descoberta fecha o ciclo. O técnico que busca reforço muitas vezes não sabe o nome de antemão. A busca de atletas abre já com resultados e aceita filtro por posição, localização, idade e números acumulados. A busca geral cobre atletas, técnicos, times e campeonatos.

O perfil consultado é público o bastante para a decisão: trajetória, números, conquistas e evolução. O visitante não edita esse perfil. O convite só aparece se o atleta ainda não está naquele elenco, e o sistema impede convite duplicado.

O atleta pode marcar que não está disponível para convites. A descoberta filtra por essa marca quando o técnico pede. A marca não apaga o perfil nem o histórico.

## 12. Arquitetura de software

O usuário usa uma aplicação web. Essa aplicação conversa com uma API REST. A API persiste num banco relacional. O formato trocado é JSON.

```text
navegador
    |  HTTP, JSON, token de sessão
    v
API
    |  acesso ao banco
    v
PostgreSQL
```

A interface é uma aplicação de página única. Link direto para uma tela interna depende de o hospedeiro devolver a página da aplicação. O estado que vem do servidor fica em cache no cliente, com atualização depois das escritas. Estado global manual fica restrito à sessão. A navegação também esconde telas de outro perfil, mas a barreira real continua na API.

Na API, cada área de domínio é um módulo: usuário, time, campeonato, partida, estatística, feed e as demais entidades da seção 5. Um pedido percorre quatro etapas, com dono claro:

1. o controlador trata HTTP, status e validação de entrada, e descarta campo que não pertence ao formato esperado;
2. o serviço apenas encaminha;
3. o caso de uso aplica a regra de negócio;
4. o repositório lê e grava.

A entidade não carrega regra. A senha não sai da API. Ela é guardada só como hash. O esquema do banco muda por migração versionada. A aplicação não altera tabela sozinha ao subir.

O processamento da súmula é síncrono e transacional de propósito. A integridade do histórico importa mais do que o tempo de resposta dessa operação, que é pontual e feita pelo organizador. Fila e mensageria ficam para uma versão em que o custo dessa etapa deixe de caber na requisição.

Stack desta versão: TypeScript nos dois lados; NestJS e TypeORM na API; PostgreSQL hospedado no Supabase; React, Vite, Tailwind CSS, React Router e TanStack Query na interface. Autenticação por JWT.

## 13. O que uma versão seguinte pode acrescentar

Sem mudar o princípio da fonte única da súmula:

- mata-mata e turno e returno, usando os formatos já reservados no modelo;
- futebol de campo, com outra matriz de pesos;
- logo do time e foto do atleta;
- mídia da partida publicada pelo atleta, como prova visual, sem substituir a súmula;
- organizador com colaboradores;
- uma entidade de clube, separada do técnico, para inscrição e comunicação;
- processamento assíncrono do que a súmula dispara, se o volume passar do que a transação única aguenta.

Nenhuma dessas frentes entra disfarçada numa especificação do MVP.
