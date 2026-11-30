# Guia do autor — como colocar conteúdo no computador

Você só mexe na pasta **`conteudo/`**. Nada de código, nada de comandos.

```
conteudo/
├─ config.js         configuração geral (nome, senha, relógio, ícones, notas…)
├─ arquivos.js       a ÁRVORE de pastas e arquivos que o visitante vê
├─ emails.js         as mensagens de e-mail
├─ navegador.js      histórico e favoritos do navegador
├─ perturbacoes.js   eventos opcionais (desligados por padrão)
├─ arquivos/         os arquivos de verdade (imagens, vídeos, PDFs…)
└─ assets/           papel de parede, foto de perfil, sons
```

Depois de editar, **salve e recarregue a página** (F5). Pronto.

> **Apague tudo que começa com `PLACEHOLDER_` antes de publicar** (nos `.js` e na pasta `conteudo/arquivos/`).
> Depois, em `config.js`, mude `modo_autor: true` para `modo_autor: false`.

---

## Índice

1. [Regras de digitação (leia uma vez)](#1-regras-de-digitação-leia-uma-vez)
2. [Adicionar um arquivo](#2-adicionar-um-arquivo)
3. [Criar pastas e subpastas](#3-criar-pastas-e-subpastas)
4. [Textos (.txt e .md)](#4-textos-txt-e-md)
5. [Imagens](#5-imagens)
6. [Diário escaneado (várias páginas)](#6-diário-escaneado-várias-páginas)
7. [Vídeos (local e externo) e legendas](#7-vídeos-local-e-externo-e-legendas)
8. [Áudio, PDF e planilhas](#8-áudio-pdf-e-planilhas)
9. [Datas](#9-datas)
10. [Esconder um arquivo](#10-esconder-um-arquivo)
11. [Mandar para a Lixeira](#11-mandar-para-a-lixeira)
12. [Proteger com senha](#12-proteger-com-senha)
13. [Liberar aos poucos](#13-liberar-aos-poucos)
14. [Tarjas pretas](#14-tarjas-pretas)
15. [E-mails e rascunhos](#15-e-mails-e-rascunhos)
16. [Histórico do navegador](#16-histórico-do-navegador)
17. [Área de trabalho, dock e notas adesivas](#17-área-de-trabalho-dock-e-notas-adesivas)
18. [Perturbações](#18-perturbações)
19. [Modo autor (verificação)](#19-modo-autor-verificação)
20. [Hospedagem e limites](#20-hospedagem-e-limites)
21. [O que isto NÃO protege](#21-o-que-isto-não-protege)
22. [Quadro de referência rápida](#22-quadro-de-referência-rápida)

---

## 1. Regras de digitação (leia uma vez)

Os arquivos `.js` de conteúdo seguem algumas regras simples:

- Texto fica entre **aspas**: `"assim"`.
- Textos longos, com várias linhas, ficam entre **crases**: `` `assim, podendo
  pular linha` ``. Se precisar escrever uma crase dentro do texto, use `` \` ``.
- Itens são separados por **vírgula**. A vírgula depois do último item é opcional.
- `{ }` abre e fecha um grupo de campos; `[ ]` abre e fecha uma lista.
- Linhas que começam com `//` são comentários (anotações suas, ignoradas pelo site).

Se errar alguma coisa, o site mostra uma tela **"Erro em um arquivo de conteúdo"** com o nome do arquivo e o número da linha. Na maioria das vezes falta uma vírgula, uma aspa ou uma chave.

---

## 2. Adicionar um arquivo

Duas etapas:

1. **Coloque o arquivo** dentro de `conteudo/arquivos/`, na pasta que quiser.
   Ex.: `conteudo/arquivos/Documentos/Casos/foto_rua.jpg`
2. **Escreva o nome dele** em `conteudo/arquivos.js`, dentro das mesmas pastas:

```js
ARQUIVOS({
  "Documentos/": {
    "Casos/": {
      "foto_rua.jpg": {}
    }
  }
});
```

O `{}` vazio significa "sem nenhuma informação extra". Dá para acrescentar campos dentro dele depois (data, senha, etc.).

> **Por que preciso escrever o nome?** Um site hospedado não consegue "olhar" o que existe numa pasta. Por isso a lista em `arquivos.js` é obrigatória. Em troca, você controla a ordem, as datas e tudo o mais.

Nomes com **acentos, espaços e maiúsculas** funcionam normalmente. Só não use `/` no meio do nome.

---

## 3. Criar pastas e subpastas

Nome terminando em **`/`** é pasta. Pastas podem ter pastas dentro, sem limite:

```js
"Documentos/": {
  "Casos/": {
    "2011/": {
      "relato.txt": `texto…`
    },
    "2012/": {}
  },
  "Pessoal/": {}
}
```

- Uma pasta vazia (`{}`) aparece vazia no explorador.
- A pasta real em `conteudo/arquivos/` deve ter o mesmo nome. Se a pasta só tem textos escritos no `arquivos.js`, ela nem precisa existir no disco.
- Para dar informações à própria pasta, use `_info`:

```js
"Antigo/": {
  _info: { oculto: true, data: "2010-08-01 10:00" },
  "nota.txt": `…`
}
```

### Dividir em vários arquivos

Se o `arquivos.js` ficar grande, você pode criar outros, por exemplo `conteudo/arquivos-casos.js`:

```js
ARQUIVOS({
  "Documentos/": {
    "Casos/": { "relato.txt": `…` }
  }
});
```

As pastas com o mesmo nome são **juntadas** automaticamente. Depois, adicione uma linha no `index.html`, junto das outras da pasta `conteudo`:

```html
<script src="conteudo/arquivos-casos.js"></script>
```

O mesmo vale para `EMAILS([...])`, `NAVEGADOR({...})` e `PERTURBACOES([...])`.

---

## 4. Textos (.txt e .md)

**Forma recomendada:** escreva o texto direto no `arquivos.js`, entre crases:

```js
"anotacao.txt": `Primeira linha.
Segunda linha.`,

"relatorio.md": {
  data: "2013-02-01 09:00",
  texto: `# Título

Texto com **negrito**, *itálico* e listas:

- item um
- item dois`
}
```

- `.txt` aparece em fonte de máquina de escrever (monoespaçada), respeitando as quebras de linha.
- `.md` aparece como documento formatado: `#` título, `**negrito**`, `*itálico*`, `- lista`, `1. lista`, `> citação`, `---` linha.

**Forma alternativa:** colocar um `.txt` de verdade em `conteudo/arquivos/…` e escrever só `"anotacao.txt": {}`.
⚠️ Esse jeito **só funciona com o site hospedado** (GitHub Pages ou servidor). Abrindo o `index.html` com dois cliques, o texto não carrega. O modo autor avisa quando isso acontece.

---

## 5. Imagens

Formatos: `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.svg`.

```js
"Imagens/": {
  "fachada.jpg": {
    data: "2011-06-02 15:30",
    alt: "Fachada de uma casa à noite",           // descrição curta (acessibilidade)
    transcricao: `Texto escrito na foto, se houver.` // botão "Transcrição"
  }
}
```

O visitante pode dar zoom (roda do mouse, pinça no celular, botões), arrastar e ver em tela cheia.

**Dica:** imagens acima de ~2 MB deixam o site lento no celular. Para fotos, 1600 px de largura em `.jpg` costuma ser suficiente.

---

## 6. Diário escaneado (várias páginas)

Várias imagens viram **um** documento, com "Página 3 de 12" e setas:

```js
"Diários/": {
  "diario_1998.jpg": {
    paginas: ["diario_p01.jpg", "diario_p02.jpg", "diario_p03.jpg"],
    alt: "Página manuscrita",
    transcricao: `Transcrição de todas as páginas…`
  }
}
```

- As páginas ficam na **mesma pasta** do item: `conteudo/arquivos/Diários/diario_p01.jpg` etc.
- As páginas não aparecem soltas no explorador; só o item `diario_1998.jpg` aparece.
- O nome do item pode ser qualquer um; não precisa existir um arquivo com esse nome.

---

## 7. Vídeos (local e externo) e legendas

Formatos: `.mp4` (recomendado), `.webm`.

**Vídeo dentro do site** (até ~50 MB):

```js
"Vídeos/": {
  "camera_02.mp4": {
    data: "2014-08-08 02:13",
    poster: "camera_02_capa.jpg",                           // imagem antes de dar play
    legendas: [{ idioma: "pt-BR", arquivo: "camera_02.vtt" }],
    transcricao: `Descrição do que acontece no vídeo.`
  }
}
```

**Vídeo grande hospedado fora** (link **direto** para o arquivo `.mp4`; YouTube não serve):

```js
"gravacao_longa.mp4": {
  url: "https://seu-servidor.com/gravacao_longa.mp4",
  poster: "gravacao_capa.jpg",
  tamanho: "640 MB"
}
```

**Legendas** são arquivos `.vtt`, assim:

```
WEBVTT

00:00:01.000 --> 00:00:04.000
Primeira fala.

00:00:05.500 --> 00:00:08.000
Segunda fala.
```

Os vídeos nunca tocam sozinhos.

---

## 8. Áudio, PDF e planilhas

- **Áudio** (`.mp3`, `.ogg`, `.wav`, `.m4a`): `"gravacao.mp3": { transcricao: `…` }`
- **PDF**: `"laudo.pdf": {}`. Abre no leitor do próprio navegador; há sempre um botão "Baixar" (alguns celulares não mostram PDF dentro da página).
- **Planilha** (`.csv`): vira uma tabela que dá para ordenar clicando nas colunas. Aceita separador `,` ou `;`. Também pode ser escrita direto: `"lista.csv": { texto: `Nome;Data\nA;01/01/2011` }`.
- **Outros** (`.docx`, `.zip`…): aparecem no explorador, mas ao abrir mostram "Não foi possível abrir este arquivo." e oferecem baixar.

---

## 9. Datas

O site **nunca** mostra datas reais. Cada arquivo tem datas fictícias, nesta ordem de prioridade:

1. Campos no arquivo:
   ```js
   "relato.txt": { data: "2011-06-02 09:14", texto: `…` }          // criado = modificado
   "relato.txt": { criado: "2011-06-02 09:14", modificado: "2011-06-03 18:40", acessado: "2016-11-20 01:02" }
   ```
2. Começo do nome: `2012-03-04_relato.txt` ou `2012-03-04_2215_relato.txt` (com hora). O prefixo continua aparecendo no nome, como num computador real.
3. `data_padrao_arquivos` em `config.js`.

Formato sempre: `"AAAA-MM-DD hh:mm"`. Data impossível (ex.: 31 de fevereiro) aparece como erro no modo autor.

---

## 10. Esconder um arquivo

```js
"ninguem_deve_ver.txt": { oculto: true, texto: `…` }
```

Só aparece quando o visitante liga "Mostrar arquivos ocultos" (o botão do olho no explorador). Funciona para pastas também (`_info: { oculto: true }`).

---

## 11. Mandar para a Lixeira

Escreva o arquivo **na pasta onde ele morava** e marque `lixeira: true`:

```js
"Documentos/": {
  "rascunho_apagado.txt": { lixeira: true, data_exclusao: "2016-11-20 03:02", texto: `…` }
}
```

- Ele some da pasta e aparece na Lixeira, com "Local original: /Documentos".
- O visitante pode abrir ou **Restaurar** (volta para a pasta original). Isso fica salvo no navegador dele.
- `data_exclusao` é opcional; sem ela, usa a data de modificação.
- Não existe "Esvaziar Lixeira".

---

## 12. Proteger com senha

```js
"cofre.txt": {
  bloqueio: { senha: "aurora", dica: "O nome da rua." },
  texto: `…`
}
```

- O arquivo aparece com um cadeado. Ao abrir, pede a senha e mostra a dica.
- Acertou uma vez, o navegador do visitante lembra.
- A busca nunca mostra trechos de arquivos bloqueados.
- **Maiúsculas, acentos e espaços extras não importam**: `"Aurora"`, `" aurora "` e `"AURÓRA"` valem igual.

**Senha escondida do código:** em vez de `senha`, use `senha_hash`. Abra `ferramentas/gerar-hash.html` no navegador, digite a senha e copie o resultado:

```js
bloqueio: { senha_hash: "239e4fe4db8cbd128471d0e04425544bb49d844aee08cf8b0f249b2da1779bb7", dica: "…" }
```

Também vale para e-mails e para a tela de entrada (`entrada.senha` / `entrada.senha_hash` em `config.js`).

---

## 13. Liberar aos poucos

Um arquivo com `liberacao` **não existe** (em lugar nenhum: explorador, busca, e-mail, recentes) até **todas** as condições serem cumpridas:

```js
"segunda_parte.txt": {
  liberacao: {
    apos_abrir: ["/Documentos/primeira_parte.txt", "email:mensagem-do-chefe"], // abriu estes
    apos_tempo_s: 600,        // 10 minutos desde a primeira visita
    apos_visitas: 2,          // voltou ao site pelo menos 2 vezes
    em: "2026-12-24 00:00"    // data REAL (só com liberacao.usar_data_real: true no config.js)
  },
  texto: `…`
}
```

Use só as condições que quiser. `apos_abrir` aceita caminhos de arquivos e `email:id-do-email`. O modo autor avisa se você apontar para algo que não existe ou criar um ciclo (A depende de B e B de A).

Funciona em pastas (`_info: { liberacao: {…} }`), e-mails, histórico do navegador e favoritos.

---

## 14. Tarjas pretas

Dentro de qualquer texto (arquivos, e-mails, transcrições, notas adesivas):

- `[[texto]]`: tarja **definitiva**. O texto **nem chega** à página; não dá para revelar nem pesquisar.
- `[[[texto]]]`: tarja que o visitante **revela clicando** (para enigmas). Este texto existe na página.

```
O endereço era [[Rua Tal, 123]] e a senha estava escrita: [[[aurora]]].
```

---

## 15. E-mails e rascunhos

Em `conteudo/emails.js`:

```js
EMAILS([
  {
    id: "mensagem-do-chefe",                      // opcional
    de: "Fulano <fulano@exemplo.test>",
    para: "Eu <eu@exemplo.test>",
    cc: "",
    data: "2014-05-09 23:12",
    assunto: "Assunto",
    pasta: "entrada",                             // entrada | enviados | rascunhos | lixo
    lido: false,                                  // em negrito até ser aberto
    anexos: ["/Documentos/Casos/laudo.pdf"],      // arquivos do computador
    corpo: `Texto da mensagem. Aceita **negrito**, listas e [[tarjas]].`
  },
  {
    de: "Eu <eu@exemplo.test>",
    para: "Alguém <alguem@exemplo.invalid>",
    data: "2016-12-01 02:40",
    assunto: "Nunca enviado",
    pasta: "rascunhos",
    corpo: `…`
  }
]);
```

- Use domínios terminados em **`.test`** ou **`.invalid`**, que não existem de verdade.
- O e-mail é só leitura: "Nova", "Responder" e "Atualizar" mostram "Sem conexão com o servidor."
- Rascunhos aparecem com o aviso "esta mensagem não foi enviada".
- `bloqueio` e `liberacao` funcionam igual aos arquivos.
- O endereço que aparece no topo do app vem de `email.conta` em `config.js`.

---

## 16. Histórico do navegador

Em `conteudo/navegador.js`:

```js
NAVEGADOR({
  historico: [
    { data: "2017-03-14 21:02", titulo: "Título da página", url: "http://site.exemplo.test/pagina", visitas: 1 }
  ],
  favoritos: [
    { titulo: "Algum site", url: "http://algum.exemplo.test/", pasta: "Trabalho" }
  ]
});
```

O histórico é agrupado por dia (mais recente primeiro). Clicar num endereço mostra "Sem conexão." O site **nunca** leva o visitante para fora.

---

## 17. Área de trabalho, dock e notas adesivas

Tudo em `conteudo/config.js`:

```js
area_de_trabalho: {
  papel_de_parede: "assets/fundo.jpg",   // null = fundo escuro padrão
  icones: [
    { rotulo: "Casos", icone: "pasta", abre: { tipo: "pasta", caminho: "/Documentos/Casos" } },
    { rotulo: "Leia-me", abre: { tipo: "arquivo", caminho: "/Documentos/leia.txt" } },
    { rotulo: "E-mail", abre: { tipo: "app", app: "email" } }
  ],
  notas_adesivas: [
    { texto: "Não esquecer.", x: 72, y: 8, rotacao: 2, largura: 170 }
  ]
},
dock: [ /* mesmo formato dos ícones */ ],
menu: [ /* opcional: ícones do painel de aplicativos (botão do canto esquerdo) */ ]
```

- Apps: `explorador`, `email`, `navegador`, `lixeira`, `busca`.
- Ícones disponíveis (pacote Tango, em `assets/icones/tango/`): `pasta`, `explorador`, `computador`, `disco`, `casa`, `area-de-trabalho`, `documento`, `imagem`, `video`, `audio`, `tabela`, `pdf`, `email`, `navegador`, `lixeira`, `busca`, `nota`, `terminal`, `recentes`, `usuario`. A Lixeira mostra o ícone "cheia" sozinha quando há itens nela.
- Notas: `x` e `y` em % da tela; no celular elas descem para não cobrir os ícones.
- `maquina.avatar`: foto na tela de entrada (ex.: `"assets/perfil.jpg"`).

---

## 18. Perturbações

Pequenos eventos discretos. Primeiro ligue em `config.js`: `perturbacoes: { ativas: true }`. Depois escreva em `conteudo/perturbacoes.js`:

```js
PERTURBACOES([
  {
    id: "arquivo-some",
    uma_vez: true,
    gatilho: { tipo: "apos_abrir", caminho: "/Documentos/Casos/relato.txt", atraso_s: 40 },
    efeito: { tipo: "mover_para_lixeira", caminho: "/Documentos/Casos/relato.txt" }
  },
  {
    id: "aviso-meia-noite",
    gatilho: { tipo: "hora_ficticia", hora: "00:00" },
    efeito: { tipo: "aviso_sistema", titulo: "Sistema", texto: "Texto do aviso." }
  }
]);
```

| Gatilho | Campos |
|---|---|
| `ao_entrar` | `atraso_s` |
| `apos_tempo` | `segundos` (desde que entrou na área de trabalho) |
| `apos_abrir` | `caminho` (ou `email:id`), `atraso_s` |
| `visita_numero` | `numero`, `atraso_s` |
| `hora_ficticia` | `hora` (`"23:00"`, relógio da barra de cima) |

| Efeito | Campos |
|---|---|
| `aviso_sistema` | `texto`, `titulo` |
| `mostrar_arquivo` | `caminho` (aparece mesmo se oculto ou não liberado) |
| `esconder_arquivo` | `caminho` |
| `alterar_data` | `caminho`, `data` |
| `mover_para_lixeira` | `caminho` |
| `renomear` | `caminho`, `novo_nome` |
| `tocar_som` | `arquivo` (dentro de `conteudo/`), `volume` |
| `abrir_arquivo` | `caminho` |

- Os caminhos são sempre os **originais**, como estão no `arquivos.js`, mesmo depois de um `renomear`.
- Cada evento acontece **uma vez por visitante** (a não ser com `uma_vez: false`). As mudanças ficam salvas no navegador dele.
- O site não tem flashes, tremores nem sons altos. Mantenha o tom discreto.

---

## 19. Modo autor (verificação)

Com `modo_autor: true` em `config.js`, aparece um botão amarelo (ou vermelho, se houver erro) na barra de cima. Ele lista:

- **Erros:** data inválida, `apos_abrir` ou anexo apontando para algo que não existe, ciclo de liberação, `senha_hash` malformado.
- **Avisos:** nome repetido na mesma pasta, vídeo sem `poster`, texto em arquivo separado aberto sem servidor, itens `PLACEHOLDER_` esquecidos.

A mesma lista sai no console do navegador (F12 → Console). **Desligue antes de publicar.**

Arquivos de imagem/vídeo que não existem no disco não são detectados pelo modo autor: eles aparecem no explorador, mas mostram "Não foi possível abrir". Teste abrindo cada um.

---

## 20. Hospedagem e limites

- **Testar no seu computador:** dê dois cliques no `index.html`. Tudo funciona, exceto textos guardados em arquivos `.txt` separados (veja a seção 4).
- **GitHub Pages:** suba a pasta inteira para um repositório e ative o Pages. Funciona em subcaminho (`usuario.github.io/nome-do-repo/`).
- **Limite do GitHub:** 100 MB por arquivo (recusa acima disso). Prefira arquivos com menos de **50 MB** e o repositório inteiro com menos de 1 GB.
- **Vídeos grandes:** hospede fora e use `url` (seção 7). Git LFS é outra opção, mas o GitHub Pages tem limitações com ele.
- **Progresso do visitante** (arquivos abertos, senhas acertadas, restaurações) fica no navegador dele. Para "zerar" todo mundo, mude `site.chave_salvamento` em `config.js`.

---

## 21. O que isto NÃO protege

Este site é uma **barreira de ARG, não segurança de verdade**.

- Qualquer pessoa que abrir as ferramentas do navegador (F12) consegue ler `conteudo/arquivos.js`, os e-mails e todos os arquivos, **inclusive os bloqueados, ocultos e ainda não liberados**.
- `senha_hash` esconde a senha de quem lê o código por cima, mas o conteúdo do arquivo protegido continua legível no `.js` ou na pasta.
- **Para segredo de verdade: não publique o arquivo antes da hora.** Suba-o para o repositório só no dia em que ele deve existir.

---

## 22. Quadro de referência rápida

### Campos de arquivo (todos opcionais)

| Campo | Exemplo | O que faz |
|---|---|---|
| `texto` | `` `…` `` | Conteúdo de .txt/.md/.csv escrito no próprio código |
| `data` | `"2011-06-02 09:14"` | Criado e modificado |
| `criado` / `modificado` / `acessado` | `"AAAA-MM-DD hh:mm"` | Datas separadas |
| `data_exclusao` | `"2016-11-20 03:02"` | Data mostrada na Lixeira |
| `titulo` | `"Outro nome"` | Nome exibido diferente do nome do arquivo |
| `descricao` | `"…"` | Propriedades e busca |
| `tags` | `["a", "b"]` | Busca (e Propriedades se `tags_visiveis`) |
| `autor` | `"…"` | Propriedades |
| `tamanho` | `"1,4 MB"` | Tamanho de mentira |
| `tipo` | `"Documento do Word"` | Texto da coluna "Tipo" |
| `ordem` | `1` | Posição fixa na pasta |
| `oculto` | `true` | Só com "mostrar ocultos" |
| `lixeira` | `true` | Vai para a Lixeira |
| `bloqueio` | `{ senha: "…", dica: "…" }` | Pede senha (ou `senha_hash`) |
| `liberacao` | `{ apos_abrir: [...], apos_tempo_s, apos_visitas, em }` | Só existe depois das condições |
| `paginas` | `["p1.jpg", "p2.jpg"]` | Várias imagens = um documento |
| `alt` | `"…"` | Descrição curta de imagem |
| `transcricao` | `` `…` `` | Botão "Transcrição" (imagem, vídeo, áudio) |
| `poster` | `"capa.jpg"` | Capa do vídeo |
| `legendas` | `[{ idioma: "pt-BR", arquivo: "v.vtt" }]` | Legendas de vídeo |
| `url` | `"https://…/v.mp4"` | Arquivo hospedado fora |
| `arquivo` | `"outra/pasta/x.jpg"` | Arquivo real em outro lugar de `conteudo/arquivos/` |
| `visualizador` | `"texto"` | Força: `texto`, `imagem`, `pdf`, `video`, `audio`, `tabela`, `nenhum` |

### Campos de e-mail

`id`, `de`, `para`, `cc`, `data`, `assunto`, `pasta` (`entrada`/`enviados`/`rascunhos`/`lixo`), `lido`, `anexos`, `corpo`, `bloqueio`, `liberacao`.

### Atalhos do visitante

| Tecla | Ação |
|---|---|
| `Esc` | Fecha a janela da frente |
| `Ctrl/Cmd + F` | Buscar |
| `Enter` | Abre o item selecionado |
| `Backspace` | Pasta acima (no explorador) |
| `← →` | Páginas (diário escaneado) |
| `+ − 0` | Zoom / ajustar (imagens) |
