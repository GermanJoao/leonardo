/*
 * ============================================================
 *  ARQUIVOS DO COMPUTADOR
 * ============================================================
 *  Esta é a "árvore" de pastas e arquivos que o visitante vê.
 *
 *  COMO FUNCIONA
 *  - Nome terminando em "/" é PASTA:      "Documentos/": { ... }
 *  - Qualquer outro nome é ARQUIVO:       "foto.jpg": { }
 *  - O arquivo real (imagem, vídeo, pdf…) fica em conteudo/arquivos/
 *    no MESMO caminho. Ex.: o item "Imagens/" > "foto.jpg" é o arquivo
 *    conteudo/arquivos/Imagens/foto.jpg
 *  - Textos (.txt, .md) podem ser escritos aqui mesmo, entre crases ` `.
 *    (Assim funcionam até abrindo o index.html direto, sem servidor.)
 *
 *  CAMPOS OPCIONAIS DE UM ARQUIVO (todos podem ficar de fora)
 *    texto:        `texto do arquivo`          (só .txt, .md, .csv)
 *    data:         "2011-06-02 09:14"          (criado e modificado)
 *    criado / modificado / acessado: "AAAA-MM-DD hh:mm"
 *    titulo:       "Nome exibido diferente do nome do arquivo"
 *    descricao:    "Aparece em Propriedades e na busca"
 *    tags:         ["a", "b"]
 *    autor:        "…"
 *    tamanho:      "1,4 MB"                    (tamanho de mentira)
 *    ordem:        1                           (força a posição na pasta)
 *    oculto:       true                        (só aparece com "mostrar ocultos")
 *    lixeira:      true                        (vai para a Lixeira; dá para restaurar)
 *    bloqueio:     { senha: "abc", dica: "…" } (ou senha_hash: "…")
 *    liberacao:    { apos_abrir: ["/caminho"], apos_tempo_s: 60, apos_visitas: 2, em: "2026-12-24 00:00" }
 *    paginas:      ["p1.jpg", "p2.jpg"]        (várias imagens = um documento)
 *    alt:          "descrição curta da imagem"
 *    transcricao:  `texto transcrito`          (imagem, vídeo, áudio)
 *    poster:       "capa.jpg"                  (imagem de capa do vídeo)
 *    legendas:     [{ idioma: "pt-BR", arquivo: "video.vtt" }]
 *    url:          "https://…/video.mp4"       (arquivo hospedado fora)
 *    arquivo:      "outra/pasta/arquivo.jpg"   (se o arquivo real estiver em outro lugar)
 *
 *  Pastas aceitam os mesmos campos dentro de "_info": { oculto: true }
 *
 *  Datas: também valem no começo do nome: "2012-03-04_relato.txt"
 *  Guia completo: docs/CONTEUDO.md
 * ============================================================
 *
 *  >>> APAGUE TUDO QUE COMEÇA COM PLACEHOLDER_ ANTES DE PUBLICAR <<<
 */
ARQUIVOS({

  "Documentos/": {

    "PLACEHOLDER_Pasta de teste/": {

      "PLACEHOLDER_Subpasta/": {
        "2012-03-04_PLACEHOLDER_texto_datado_pelo_nome.txt": {
          texto: `Conteúdo de teste do arquivo de texto.
A data deste arquivo vem do começo do nome.`
        }
      },

      // .md com título, lista e as duas tarjas
      "PLACEHOLDER_markdown.md": {
        data: "2013-05-20 14:02",
        descricao: "Arquivo de teste em markdown.",
        texto: `# Título de teste

Parágrafo de teste com **negrito** e *itálico*.

- item de teste um
- item de teste dois

> Citação de teste.

Trecho com tarja definitiva: [[este texto nunca aparece]].
Trecho com tarja que revela ao clicar: [[[texto revelado de teste]]].`
      },

      // texto em arquivo separado (só abre com servidor; ver docs/CONTEUDO.md)
      "PLACEHOLDER_texto_em_arquivo.txt": { data: "2014-01-09 08:30" },

      "PLACEHOLDER_tabela.csv": { data: "2014-02-11 10:00" },

      "PLACEHOLDER_documento.pdf": { data: "2014-03-15 16:45", tamanho: "48 KB" },

      // protegido por senha (senha de teste: teste)
      "PLACEHOLDER_bloqueado.txt": {
        data: "2015-07-01 23:10",
        bloqueio: { senha: "teste", dica: "A senha de teste é teste." },
        texto: `Conteúdo de teste do arquivo bloqueado.`
      },

      // só aparece depois que o visitante abrir o PLACEHOLDER_markdown.md
      "PLACEHOLDER_liberado_depois.txt": {
        data: "2015-08-02 01:15",
        liberacao: { apos_abrir: ["/Documentos/PLACEHOLDER_Pasta de teste/PLACEHOLDER_markdown.md"] },
        texto: `Conteúdo de teste liberado depois de abrir outro arquivo.`
      },

      "PLACEHOLDER_oculto.txt": {
        oculto: true,
        texto: `Conteúdo de teste do arquivo oculto.`
      },

      "PLACEHOLDER_apagado.txt": {
        lixeira: true,
        data: "2016-11-20 03:02",
        texto: `Conteúdo de teste do arquivo na Lixeira.`
      }
    }
  },

  "Imagens/": {
    "PLACEHOLDER_imagem.png": {
      data: "2012-09-09 17:20",
      alt: "Imagem de teste com formas geométricas."
    },

    // várias páginas formando um documento só
    "PLACEHOLDER_digitalizacao.svg": {
      data: "2013-10-10 11:11",
      paginas: ["PLACEHOLDER_pagina_1.svg", "PLACEHOLDER_pagina_2.svg", "PLACEHOLDER_pagina_3.svg"],
      alt: "Página de teste digitalizada.",
      transcricao: `Transcrição de teste das páginas.`
    }
  },

  "Vídeos/": {
    // vídeo hospedado fora (endereço de teste que não existe, de propósito)
    "PLACEHOLDER_video.mp4": {
      data: "2016-04-04 21:00",
      url: "https://exemplo.invalid/PLACEHOLDER_video.mp4",
      poster: "PLACEHOLDER_capa.svg",
      tamanho: "86 MB"
    }
  },

  "Áudio/": {
    "PLACEHOLDER_audio.wav": {
      data: "2016-05-05 05:05",
      transcricao: `Transcrição de teste do áudio.`
    }
  }
});
