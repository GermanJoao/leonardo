/*
 * vfs.js — sistema de arquivos virtual.
 *
 * Lê a árvore escrita pelo autor em conteudo/arquivos.js e monta pastas e
 * arquivos com todos os valores já resolvidos (datas, tipo, endereço do
 * arquivo real, oculto, lixeira, bloqueio, liberação…).
 *
 * Convenção da árvore:
 *   "Nome da pasta/": { ... }     ← chave terminando em "/" é pasta
 *   "_info": { ... }              ← dentro de uma pasta: dados da própria pasta
 *   "arquivo.ext": { ... }        ← arquivo (o objeto pode ser vazio: {})
 *   "nota.txt": `texto`           ← atalho: texto escrito direto no código
 *
 * Por padrão o arquivo real fica em conteudo/arquivos/<mesmo caminho>.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;

  var VISUALIZADORES = {
    texto: ['txt', 'md', 'log', 'json'],
    imagem: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'],
    pdf: ['pdf'],
    video: ['mp4', 'webm', 'ogv', 'mov'],
    audio: ['mp3', 'ogg', 'wav', 'm4a', 'oga'],
    tabela: ['csv']
  };
  var POR_EXT = {};
  Object.keys(VISUALIZADORES).forEach(function (v) {
    VISUALIZADORES[v].forEach(function (e) { POR_EXT[e] = v; });
  });

  var TIPO_LEGIVEL = {
    texto: 'Documento de texto', imagem: 'Imagem', pdf: 'Documento PDF', video: 'Vídeo',
    audio: 'Áudio', tabela: 'Planilha (CSV)', nenhum: 'Arquivo'
  };

  var BASE = 'conteudo/arquivos';

  var raiz = null;
  var porChave = {};   // caminho atual (normalizado) -> nó
  var porId = {};      // caminho original (normalizado) -> nó
  var todos = [];
  var emails = [];
  var avisos = [];
  var cacheTexto = {};

  function aviso(nivel, texto) { avisos.push({ nivel: nivel, texto: texto }); }

  function dataPadrao() {
    var m = ARG.dados.config.mundo || {};
    return U.lerData(m.data_padrao_arquivos || '') || new Date(2012, 0, 1, 12, 0);
  }

  function resolverFonte(relativo, pastaReal) {
    if (!relativo) return null;
    if (/^(https?:|data:)/i.test(relativo)) return relativo;
    if (relativo.charAt(0) === '/') return U.urlArquivo(BASE + relativo);
    return U.urlArquivo(pastaReal + '/' + relativo);
  }

  function lerDataMeta(meta, campo, onde) {
    if (meta[campo] == null) return null;
    var d = U.lerData(meta[campo]);
    if (!d) aviso('erro', 'Data inválida em ' + onde + ' (campo "' + campo + '"): "' + meta[campo] + '". Use o formato AAAA-MM-DD hh:mm.');
    return d;
  }

  function aplicarMetaComum(no, meta, onde) {
    no.meta = meta;
    no.titulo = meta.titulo || no.nome;
    no.descricao = meta.descricao || '';
    no.tags = Array.isArray(meta.tags) ? meta.tags : (meta.tags ? String(meta.tags).split(',').map(function (t) { return t.trim(); }) : []);
    no.autor = meta.autor || '';
    no.ordem = typeof meta.ordem === 'number' ? meta.ordem : null;
    no.oculto = !!meta.oculto;
    no.lixeira = !!meta.lixeira;
    no.liberacao = meta.liberacao || null;
    no.bloqueio = meta.bloqueio || null;

    var dataNome = U.dataDoNome(no.nome);
    var dGeral = lerDataMeta(meta, 'data', onde);
    no.criado = lerDataMeta(meta, 'criado', onde) || dGeral || dataNome || dataPadrao();
    no.modificado = lerDataMeta(meta, 'modificado', onde) || dGeral || dataNome || no.criado;
    no.acessado = lerDataMeta(meta, 'acessado', onde) || no.modificado;
    no.dataExclusao = lerDataMeta(meta, 'data_exclusao', onde) || no.modificado;

    if (no.bloqueio) {
      if (no.bloqueio.senha_hash && !ARG.Cripto.hashValido(no.bloqueio.senha_hash)) {
        aviso('erro', 'senha_hash malformado em ' + onde + ' (precisa ter 64 caracteres 0-9/a-f).');
      }
      if (no.bloqueio.senha == null && !no.bloqueio.senha_hash) {
        aviso('aviso', 'Bloqueio sem senha em ' + onde + ' (use "senha" ou "senha_hash").');
      }
    }
    if (/^PLACEHOLDER_/i.test(no.nome)) no.placeholder = true;
  }

  function novaPasta(nome, caminho, pai, meta) {
    var no = { tipo: 'pasta', nome: nome, id: caminho, caminho: caminho, pai: pai, filhos: [] };
    aplicarMetaComum(no, meta || {}, caminho);
    no.visualizador = 'pasta';
    no.tipoLegivel = 'Pasta de arquivos';
    return no;
  }

  function novoArquivo(nome, caminho, pai, valor, pastaReal) {
    var meta;
    if (typeof valor === 'string') meta = { texto: valor };
    else if (valor === true || valor == null) meta = {};
    else if (typeof valor === 'object' && !Array.isArray(valor)) meta = valor;
    else {
      aviso('erro', 'Valor inesperado para "' + caminho + '". Use {} ou { ...campos... }.');
      meta = {};
    }

    var no = { tipo: 'arquivo', nome: nome, id: caminho, caminho: caminho, pai: pai };
    aplicarMetaComum(no, meta, caminho);
    no.ext = U.extensao(nome);
    no.paginas = null;

    if (Array.isArray(meta.paginas) && meta.paginas.length) {
      no.paginas = meta.paginas.map(function (p) { return resolverFonte(p, pastaReal); });
    }

    var vis = meta.visualizador || POR_EXT[no.ext] || (no.paginas ? 'imagem' : 'nenhum');
    if (!TIPO_LEGIVEL[vis]) {
      aviso('aviso', 'Visualizador desconhecido "' + vis + '" em ' + caminho + '.');
      vis = 'nenhum';
    }
    no.visualizador = vis;
    no.tipoLegivel = meta.tipo || (no.ext ? TIPO_LEGIVEL[vis] + ' (.' + no.ext + ')' : TIPO_LEGIVEL[vis]);

    no.texto = typeof meta.texto === 'string' ? meta.texto : null;
    if (meta.url) no.fonte = meta.url;
    else if (meta.arquivo) no.fonte = resolverFonte(meta.arquivo.charAt(0) === '/' ? meta.arquivo : '/' + meta.arquivo, pastaReal);
    else if (no.paginas) no.fonte = no.paginas[0];
    else no.fonte = U.urlArquivo(BASE + caminho);
    no.externo = !!meta.url;

    no.poster = meta.poster ? resolverFonte(meta.poster, pastaReal) : null;
    no.legendas = (meta.legendas || []).map(function (l) {
      return { idioma: l.idioma || 'pt-BR', rotulo: l.rotulo || l.idioma || 'Legenda', url: resolverFonte(l.arquivo, pastaReal) };
    });
    no.transcricao = meta.transcricao || '';
    no.alt = meta.alt || '';

    no.tamanhoExibido = meta.tamanho_exibido || meta.tamanho || null;
    no.tamanho = null;
    if (!no.tamanhoExibido && no.texto != null) no.tamanho = U.bytesDoTexto(no.texto);

    if (no.visualizador === 'texto' && no.texto == null && !meta.url && U.abertoComoArquivo) {
      aviso('aviso', '"' + caminho + '" é texto em arquivo separado: só abre com o site num servidor ' +
        '(GitHub Pages ou servidor local). Para funcionar abrindo o index.html direto, escreva o texto em "texto:".');
    }
    if (no.visualizador === 'video' && !no.poster) {
      aviso('aviso', 'Vídeo sem "poster" (imagem de capa): ' + caminho + '.');
    }
    return no;
  }

  function percorrer(obj, pasta, pastaReal) {
    if (!obj || typeof obj !== 'object') return;
    var nomesVistos = {};
    Object.keys(obj).forEach(function (chave) {
      if (chave === '_info') return;
      var valor = obj[chave];
      var ehPasta = chave.slice(-1) === '/';
      var nome = (ehPasta ? chave.slice(0, -1) : chave).normalize('NFC').trim();
      if (!nome || nome.indexOf('/') !== -1) {
        aviso('erro', 'Nome inválido "' + chave + '" em ' + pasta.caminho + ' (não use "/" no meio do nome).');
        return;
      }
      var k = nome.toLowerCase();
      if (nomesVistos[k]) {
        aviso('aviso', 'Nome repetido (ignorando maiúsculas) em ' + pasta.caminho + ': "' + nome + '".');
      }
      nomesVistos[k] = true;

      var caminho = U.juntarCaminho(pasta.caminho, nome);
      var no;
      if (ehPasta) {
        var conteudo = valor && typeof valor === 'object' ? valor : {};
        no = novaPasta(nome, caminho, pasta, conteudo._info || {});
        registrar(no);
        percorrer(conteudo, no, pastaReal + '/' + nome);
      } else {
        no = novoArquivo(nome, caminho, pasta, valor, pastaReal);
        registrar(no);
      }
      pasta.filhos.push(no);
    });
  }

  function registrar(no) {
    porId[U.chaveCaminho(no.id)] = no;
    porChave[U.chaveCaminho(no.caminho)] = no;
    todos.push(no);
  }

  function recalcularCaminhos(no) {
    no.caminho = no.pai ? U.juntarCaminho(no.pai.caminho, no.nome) : '/';
    (no.filhos || []).forEach(recalcularCaminhos);
  }

  function reindexar() {
    porChave = {};
    todos.forEach(function (n) { porChave[U.chaveCaminho(n.caminho)] = n; });
  }

  /** Mudanças feitas por perturbações (renomear, mover para a lixeira…), guardadas por visitante. */
  function aplicarMutacoes() {
    var muts = ARG.Store.get('mutacoes', []);
    muts.forEach(function (m) {
      var no = porId[U.chaveCaminho(m.id)];
      if (!no) return;
      if (m.tipo === 'renomear' && m.nome) {
        no.nome = m.nome; no.titulo = (no.meta.titulo && no.meta.titulo !== no.nome) ? no.meta.titulo : m.nome;
        no.ext = U.extensao(m.nome) || no.ext;
        recalcularCaminhos(no);
      } else if (m.tipo === 'alterar_data') {
        var d = U.lerData(m.data);
        if (d) { no.modificado = d; no.acessado = d; }
      } else if (m.tipo === 'lixeira') {
        no.lixeira = true; no.dataExclusao = ARG.Relogio.agora();
      } else if (m.tipo === 'mostrar') {
        no.forcarVisivel = true; no.forcarOculto = false;
      } else if (m.tipo === 'esconder') {
        no.forcarOculto = true; no.forcarVisivel = false;
      }
    });
    reindexar();
  }

  function normalizarEmails() {
    emails = (ARG.dados.emails || []).map(function (e, i) {
      var id = String(e.id || ('email-' + (i + 1)));
      var onde = 'e-mail "' + (e.assunto || id) + '"';
      var d = U.lerData(e.data || '');
      if (e.data && !d) aviso('erro', 'Data inválida no ' + onde + ': "' + e.data + '".');
      var anexos = Array.isArray(e.anexos) ? e.anexos :
        (e.anexos ? String(e.anexos).split(',').map(function (s) { return s.trim(); }).filter(Boolean) : []);
      var pasta = String(e.pasta || 'entrada').toLowerCase();
      if (['entrada', 'enviados', 'rascunhos', 'lixo'].indexOf(pasta) === -1) {
        aviso('aviso', 'Pasta de e-mail desconhecida "' + pasta + '" no ' + onde + '. Usando "entrada".');
        pasta = 'entrada';
      }
      return {
        id: id, chave: 'email:' + id.toLowerCase(), de: e.de || '', para: e.para || '', cc: e.cc || '',
        data: d || dataPadrao(), assunto: e.assunto || '(sem assunto)', pasta: pasta,
        lido: e.lido !== false, anexos: anexos, corpo: e.corpo || '',
        liberacao: e.liberacao || null, bloqueio: e.bloqueio || null,
        placeholder: /PLACEHOLDER_/i.test(e.assunto || '')
      };
    });
  }

  function validar() {
    // referências de apos_abrir e anexos
    var grafo = {};
    todos.forEach(function (n) {
      var lib = n.liberacao;
      if (lib && lib.apos_abrir) {
        var lista = Array.isArray(lib.apos_abrir) ? lib.apos_abrir : [lib.apos_abrir];
        grafo[U.chaveCaminho(n.id)] = [];
        lista.forEach(function (c) {
          if (/^email:/i.test(c)) {
            var ok = emails.some(function (e) { return e.chave === String(c).toLowerCase(); });
            if (!ok) aviso('erro', '"apos_abrir" em ' + n.id + ' aponta para e-mail inexistente: ' + c);
            return;
          }
          var alvo = porId[U.chaveCaminho(c)];
          if (!alvo) aviso('erro', '"apos_abrir" em ' + n.id + ' aponta para arquivo inexistente: ' + c);
          else grafo[U.chaveCaminho(n.id)].push(U.chaveCaminho(alvo.id));
        });
      }
    });
    // ciclos de liberação (A exige B e B exige A)
    var estado = {};
    function visitar(k, pilha) {
      if (estado[k] === 1) {
        aviso('erro', 'Ciclo de liberação: ' + pilha.concat(k).join(' → ') + '. Nenhum desses arquivos jamais aparecerá.');
        return;
      }
      if (estado[k] === 2) return;
      estado[k] = 1;
      (grafo[k] || []).forEach(function (f) { visitar(f, pilha.concat(k)); });
      estado[k] = 2;
    }
    Object.keys(grafo).forEach(function (k) { visitar(k, []); });

    emails.forEach(function (e) {
      e.anexos.forEach(function (a) {
        if (!porId[U.chaveCaminho(a)]) aviso('erro', 'Anexo inexistente no e-mail "' + e.assunto + '": ' + a);
      });
    });

    var ph = todos.filter(function (n) { return n.placeholder; }).length +
      emails.filter(function (e) { return e.placeholder; }).length;
    if (ph) aviso('aviso', ph + ' item(ns) de teste PLACEHOLDER_ ainda presentes. Apague antes de publicar.');
  }

  var VFS = {
    construir: function () {
      avisos = []; todos = []; porChave = {}; porId = {};
      raiz = novaPasta('', '/', null, {});
      raiz.titulo = (ARG.dados.config.maquina || {}).nome_maquina || 'Computador';
      porChave['/'] = raiz; porId['/'] = raiz;
      percorrer(ARG.dados.arquivos, raiz, BASE);
      var restaurados = ARG.Store.get('restaurados', []);
      todos.forEach(function (n) {
        if (restaurados.indexOf(U.chaveCaminho(n.id)) !== -1) n.restaurado = true;
      });
      aplicarMutacoes();
      normalizarEmails();
      validar();
    },

    raiz: function () { return raiz; },
    todos: function () { return todos; },
    emails: function () { return emails; },
    avisos: function () { return avisos; },
    visualizadores: VISUALIZADORES,

    encontrar: function (caminho) {
      if (!caminho) return null;
      if (caminho.charAt(0) !== '/') caminho = '/' + caminho;
      return porChave[U.chaveCaminho(caminho)] || null;
    },
    encontrarPorId: function (id) {
      return porId[U.chaveCaminho(id)] || null;
    },

    naLixeira: function (no) {
      return !!(no.lixeira && !no.restaurado);
    },

    /** Condições de liberação do nó e de todas as pastas acima dele. */
    liberado: function (no) {
      for (var n = no; n; n = n.pai) {
        if (n.forcarOculto) return false;
        if (n.forcarVisivel) continue;
        if (!ARG.Liberacao.ok(n.liberacao)) return false;
      }
      return true;
    },

    /** O nó aparece ao listar a pasta dele? */
    aparece: function (no, ocultos) {
      if (no.forcarOculto) return false;
      if (!VFS.liberado(no)) return false;
      if (VFS.naLixeira(no)) return false;
      if (no.oculto && !no.forcarVisivel && !ocultos) return false;
      return true;
    },

    /** O nó pode ser alcançado (pasta acima não está oculta nem na lixeira)? */
    alcancavel: function (no, ocultos) {
      if (!VFS.liberado(no)) return false;
      for (var n = no; n && n.pai; n = n.pai) {
        if (n.forcarOculto) return false;
        if (VFS.naLixeira(n)) return 'lixeira';
        if (n.oculto && !n.forcarVisivel && !ocultos) return false;
      }
      return true;
    },

    listar: function (pasta, ocultos) {
      return (pasta.filhos || []).filter(function (f) { return VFS.aparece(f, ocultos); })
        .sort(VFS.comparar);
    },

    comparar: function (a, b) {
      if (a.ordem != null || b.ordem != null) {
        if (a.ordem == null) return 1;
        if (b.ordem == null) return -1;
        if (a.ordem !== b.ordem) return a.ordem - b.ordem;
      }
      if (a.tipo !== b.tipo) return a.tipo === 'pasta' ? -1 : 1;
      return a.titulo.localeCompare(b.titulo, 'pt-BR', { numeric: true, sensitivity: 'base' });
    },

    itensNaLixeira: function () {
      return todos.filter(function (n) {
        return VFS.naLixeira(n) && VFS.liberado(n) && !n.forcarOculto;
      });
    },

    emailVisivel: function (e) {
      return ARG.Liberacao.ok(e.liberacao);
    },

    restaurar: function (no) {
      no.restaurado = true;
      ARG.Store.adicionar('restaurados', U.chaveCaminho(no.id));
      U.emitir('vfs');
    },

    /** Texto de um arquivo: o escrito no código ou o arquivo separado. */
    lerTexto: function (no) {
      if (no.texto != null) return Promise.resolve(no.texto);
      if (cacheTexto[no.fonte] != null) return Promise.resolve(cacheTexto[no.fonte]);
      return U.buscarTexto(no.fonte).then(function (t) {
        cacheTexto[no.fonte] = t;
        if (no.tamanho == null) no.tamanho = U.bytesDoTexto(t);
        return t;
      });
    },

    textoEmCache: function (no) {
      return no.texto != null ? no.texto : (cacheTexto[no.fonte] != null ? cacheTexto[no.fonte] : null);
    },

    /** Tamanho real pela rede (só com servidor). */
    descobrirTamanho: function (no) {
      if (no.tamanho != null || no.tamanhoExibido || no.externo || U.abertoComoArquivo || no.tipo !== 'arquivo') {
        return Promise.resolve(no.tamanho);
      }
      if (no._tamanhoPromessa) return no._tamanhoPromessa;
      var urls = no.paginas || [no.fonte];
      no._tamanhoPromessa = Promise.all(urls.map(function (u) {
        return fetch(u, { method: 'HEAD' }).then(function (r) {
          return r.ok ? Number(r.headers.get('content-length')) || 0 : 0;
        }).catch(function () { return 0; });
      })).then(function (lista) {
        var t = lista.reduce(function (a, b) { return a + b; }, 0);
        no.tamanho = t || null;
        return no.tamanho;
      });
      return no._tamanhoPromessa;
    },

    tamanhoTexto: function (no) {
      if (no.tipo === 'pasta') return '';
      if (no.tamanhoExibido) return no.tamanhoExibido;
      return no.tamanho != null ? U.formatarTamanho(no.tamanho) : '—';
    }
  };

  ARG.VFS = VFS;
})();
