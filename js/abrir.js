/*
 * abrir.js — ponto único para abrir pastas, arquivos e aplicativos.
 * Cuida de: senha, registro de "abertos" (para liberações), recentes e link no endereço.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;

  var APPS = {
    explorador: { icone: 'explorador', abrir: function () { ARG.apps.explorador.abrir('/'); } },
    email: { icone: 'email', abrir: function () { ARG.apps.email.abrir(); } },
    navegador: { icone: 'navegador', abrir: function () { ARG.apps.navegador.abrir(); } },
    historico_navegador: { alias: 'navegador' },
    lixeira: { icone: 'lixeira', abrir: function () { ARG.apps.lixeira.abrir(); } },
    busca: { icone: 'busca', abrir: function (termo) { ARG.apps.busca.abrir(termo); } }
  };

  function chave(no) { return U.chaveCaminho(no.id); }

  /** Caminho → texto para o endereço (#/Pasta/arquivo.txt), cada pedaço codificado. */
  function paraHash(caminho) {
    return caminho.split('/').map(encodeURIComponent).join('/');
  }

  function naoEncontrado() {
    return ARG.Dialogos.aviso('O item não foi encontrado. Ele pode ter sido movido ou excluído.', 'Sistema', 'aviso');
  }

  var Abrir = {
    paraHash: paraHash,

    app: function (nome, arg) {
      var a = APPS[nome];
      if (a && a.alias) { nome = a.alias; a = APPS[nome]; }
      var ativos = ARG.dados.config.apps || {};
      var cfgNome = nome === 'navegador' ? 'historico_navegador' : nome;
      if (!a || ativos[cfgNome] === false) return naoEncontrado();
      ARG.Sons.clique();
      a.abrir(arg);
    },

    iconeApp: function (nome) {
      var a = APPS[nome];
      if (a && a.alias) a = APPS[a.alias];
      return a ? a.icone : 'documento';
    },

    /** alvo = { tipo: "pasta"|"arquivo"|"app", caminho, app } (formato da config) */
    alvo: function (alvo) {
      if (!alvo) return;
      if (alvo.tipo === 'app') return Abrir.app(alvo.app);
      if (alvo.tipo === 'pasta') return Abrir.caminho(alvo.caminho, 'pasta');
      return Abrir.caminho(alvo.caminho);
    },

    caminho: function (caminho, tipoEsperado) {
      var no = ARG.VFS.encontrar(caminho);
      if (!no || (tipoEsperado && no.tipo !== tipoEsperado)) return naoEncontrado();
      return Abrir.no(no);
    },

    /** Abre um nó do sistema de arquivos. opcoes.daLixeira permite abrir itens excluídos. */
    no: function (no, opcoes) {
      opcoes = opcoes || {};
      var VFS = ARG.VFS;
      if (!no) return naoEncontrado();
      var alc = VFS.alcancavel(no, true);
      if (!alc || no.forcarOculto) return naoEncontrado();
      if ((alc === 'lixeira' || VFS.naLixeira(no)) && !opcoes.daLixeira) return naoEncontrado();

      if (no.tipo === 'pasta') {
        ARG.Sons.clique();
        return ARG.apps.explorador.abrir(no.caminho);
      }

      var desbloqueio = Promise.resolve(true);
      if (no.bloqueio && !ARG.Store.tem('senhas_ok', chave(no))) {
        desbloqueio = ARG.Dialogos.senha('Arquivo protegido', no.titulo, no.bloqueio.dica,
          function (s) { return ARG.Cripto.conferir(s, no.bloqueio); },
          no.bloqueio.mensagem_erro || (ARG.dados.config.entrada || {}).mensagem_erro)
          .then(function (ok) {
            if (ok) ARG.Store.adicionar('senhas_ok', chave(no));
            return ok;
          });
      }

      return desbloqueio.then(function (ok) {
        if (!ok) return;
        ARG.Sons.clique();
        Abrir.registrar(no);
        Abrir.mostrar(no);
      });
    },

    /** Marca como aberto (liberações dependem disto), recentes e perturbações. */
    registrar: function (no) {
      var novo = ARG.Store.adicionar('abertos', chave(no));
      var rec = ARG.Store.get('recentes', []).filter(function (c) { return c !== chave(no); });
      rec.unshift(chave(no));
      ARG.Store.set('recentes', rec.slice(0, 10));
      no.acessadoNaSessao = true;
      if (novo) U.emitir('vfs');
      U.emitir('aberto', no);
      U.emitir('recentes');
    },

    registrarEmail: function (email) {
      var novo = ARG.Store.adicionar('abertos', email.chave);
      if (novo) U.emitir('vfs');
      U.emitir('aberto', { id: email.chave, email: email });
    },

    mostrar: function (no) {
      var vis = (ARG.Visualizadores || {})[no.visualizador];
      if (!vis) return Abrir.oferecerDownload(no);
      var r = vis(no);
      ARG.Janelas.abrir({
        id: 'arq:' + chave(no),
        titulo: no.titulo,
        icone: { texto: 'documento', imagem: 'imagem', pdf: 'pdf', video: 'video', audio: 'audio', tabela: 'tabela' }[no.visualizador] || 'documento',
        conteudo: r.conteudo,
        largura: r.largura,
        altura: r.altura,
        classe: 'janela-vis janela-' + no.visualizador,
        hash: paraHash(no.caminho)
      });
    },

    oferecerDownload: function (no) {
      if (!no.fonte) return ARG.Dialogos.aviso('Não foi possível abrir este arquivo.', no.titulo, 'aviso');
      return ARG.Dialogos.confirmar('Não foi possível abrir este arquivo. Deseja baixá-lo?', no.titulo)
        .then(function (ok) {
          if (!ok) return;
          var a = U.el('a', { href: no.fonte, download: no.nome });
          document.body.appendChild(a); a.click(); a.remove();
        });
    },

    /** Lê o endereço (#/Pasta/arquivo ou #email) e abre o que estiver lá. */
    doEndereco: function () {
      var h = location.hash.replace(/^#/, '');
      if (!h) return;
      var caminho;
      try { caminho = h.split('/').map(decodeURIComponent).join('/'); } catch (e) { return; }
      if (caminho.charAt(0) !== '/') {
        if (APPS[caminho]) Abrir.app(caminho);
        return;
      }
      var no = ARG.VFS.encontrar(caminho);
      if (!no || !ARG.VFS.alcancavel(no, true) || ARG.VFS.naLixeira(no)) {
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ok */ }
        return naoEncontrado();
      }
      Abrir.no(no);
    }
  };

  ARG.Abrir = Abrir;
})();
