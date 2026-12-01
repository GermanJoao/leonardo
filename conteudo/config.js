/*
 * ============================================================
 *  CONFIGURAÇÃO GERAL DO COMPUTADOR
 * ============================================================
 *  Tudo aqui é editável. Linhas que começam com // são comentários
 *  e não fazem nada (servem só para explicar).
 *
 *  Cuidado com: vírgulas entre os itens, aspas fechadas e chaves { }.
 *  Se errar algo, o site mostra uma tela dizendo o arquivo e a linha.
 * ============================================================
 */
CONFIG({

  // Mostra no topo da tela um botão com avisos sobre o conteúdo
  // (arquivo que não existe, data errada, PLACEHOLDER esquecido…).
  // >>> DEIXE false ANTES DE PUBLICAR. <<<
  modo_autor: false,

  site: {
    titulo_aba: "Sem título",             // texto da aba do navegador
    idioma: "pt-BR",
    chave_salvamento: "arg_investigador_v1" // mude isto para "zerar" o progresso de todos os visitantes
  },

  mundo: {
    ano: 2017,
    // Relógio da barra de cima. A hora real do visitante nunca aparece.
    //   modo "fixo":  sempre mostra "inicio"
    //   modo "corre": começa em "inicio" e anda enquanto a página está aberta
    relogio: { modo: "corre", inicio: "2017-03-14 22:41" },
    // Data usada quando um arquivo não tem data própria
    data_padrao_arquivos: "2012-01-01 12:00"
  },

  maquina: {
    nome_maquina: "PC-LEONARDO",       // nome do "disco" no explorador
    usuario: "leonardo",
    nome_exibicao: "Leonardo Amaral",    // nome na tela de entrada
    avatar: null                 // ex.: "assets/foto-perfil.jpg" (dentro de conteudo/)
  },

  entrada: {
    tela_login: true,            // false = vai direto para a área de trabalho
    inicializacao: true,         // tela curta de "Iniciando…" (pula com clique)
    duracao_inicializacao_s: 2,  // no máximo 3
    aviso_conteudo: "",          // se tiver texto, aparece antes de tudo (uma vez por sessão)
    // Senha da tela de entrada. Use UMA das duas formas (ou nenhuma, para entrar sem senha):
    //   senha: "minha senha"          ← fácil, mas visível para quem olhar o código
    //   senha_hash: "64 letras/números"  ← gere em ferramentas/gerar-hash.html
    senha: "",
    senha_hash: null,
    dica: "",
    mensagem_erro: "Senha incorreta."
  },

  area_de_trabalho: {
    // Imagem de fundo (dentro de conteudo/). null = fundo padrão escuro.
    papel_de_parede: null,

    // Ícones na área de trabalho.
    //   abre: { tipo: "pasta",   caminho: "/Documentos" }
    //   abre: { tipo: "arquivo", caminho: "/Documentos/nota.txt" }
    //   abre: { tipo: "app",     app: "explorador" | "email" | "navegador" | "lixeira" | "busca" }
    // "icone" (opcional): pasta, explorador, computador, disco, casa, area-de-trabalho,
    //   documento, imagem, video, audio, tabela, pdf, email, navegador, lixeira, busca,
    //   nota, terminal, recentes, usuario  (ícones Tango, em assets/icones/tango/)
    icones: [
      { rotulo: "Computador", icone: "computador", abre: { tipo: "app", app: "explorador" } },
      { rotulo: "Documentos", icone: "pasta", abre: { tipo: "pasta", caminho: "/Documentos" } },
      { rotulo: "E-mail", abre: { tipo: "app", app: "email" } },
      { rotulo: "Lixeira", abre: { tipo: "app", app: "lixeira" } }
    ],

    // Notas amarelas coladas na tela. x e y em % da tela. rotacao em graus (opcional).
    notas_adesivas: [
      { texto: "IPVA 2ª parcela até dia 20!\n\nligar no provedor (de novo)", x: 74, y: 6, rotacao: 2 }
    ]
  },

  // Ícones fixos do dock (barra de baixo). Mesmo formato dos ícones acima.
  // Apague esta lista inteira para usar o padrão.
  dock: [
    { rotulo: "Arquivos", icone: "explorador", abre: { tipo: "app", app: "explorador" } },
    { rotulo: "E-mail", icone: "email", abre: { tipo: "app", app: "email" } },
    { rotulo: "Navegador", icone: "navegador", abre: { tipo: "app", app: "navegador" } },
    { rotulo: "Lixeira", icone: "lixeira", abre: { tipo: "app", app: "lixeira" } }
  ],

  // Aplicativos que existem neste computador (false = some de todo lugar)
  apps: {
    explorador: true,
    email: true,
    historico_navegador: true,
    lixeira: true,
    busca: true
  },

  email: {
    conta: "leonardo.amaral@mail.comp"  // aparece no topo do app de e-mail ("" para esconder)
  },

  explorador: {
    tags_visiveis: false  // mostrar "tags" na janela de Propriedades
  },

  liberacao: {
    // Se true, arquivos com liberacao.em só aparecem depois daquela data REAL.
    usar_data_real: false
  },

  sons: {
    ativos: false,   // tudo desligado por padrão
    ambiente: null,  // ex.: "assets/ambiente.mp3" (toca em loop, baixinho)
    clique: null,    // ex.: "assets/clique.wav"
    volume: 0.3      // de 0 a 1
  },

  perturbacoes: {
    ativas: false    // eventos escritos em conteudo/perturbacoes.js
  }
});
