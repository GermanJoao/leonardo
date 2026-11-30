/* main.js — inicialização. Último script carregado. */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;

  /** Erros de digitação nos arquivos de conteúdo: mostra onde estão. */
  function mostrarErrosCarga() {
    if (!ARG.errosCarga.length) return Promise.resolve();
    return new Promise(function (ok) {
      var lista = U.el('ul');
      ARG.errosCarga.forEach(function (e) {
        lista.appendChild(U.el('li', { text: e.arquivo + (e.linha ? ', linha ' + e.linha : '') + ': ' + e.mensagem }));
      });
      var bt = U.el('button', { type: 'button', class: 'botao', text: 'Continuar mesmo assim' });
      var t = U.el('div', { class: 'tela-cheia tela-erro-carga' }, U.el('div', { class: 'erro-carga' }, [
        U.el('h1', { text: 'Erro em um arquivo de conteúdo' }),
        U.el('p', { text: 'Algum arquivo da pasta conteudo/ tem um erro de digitação (vírgula, aspas ou chave faltando). Corrija e recarregue a página.' }),
        lista,
        bt
      ]));
      document.getElementById('app').appendChild(t);
      bt.addEventListener('click', function () { t.remove(); ok(); });
    });
  }

  function contarVisita() {
    var S = ARG.Store;
    if (!S.get('primeira_visita')) S.set('primeira_visita', Date.now());
    if (!S.sessao.get('visita')) {
      S.set('visitas', S.get('visitas', 0) + 1);
      S.sessao.set('visita', '1');
    }
  }

  /** Verifica de tempos em tempos se algo foi liberado (liberação por tempo). */
  function vigiarLiberacoes() {
    function assinatura() {
      var v = ARG.VFS.todos().filter(function (n) { return ARG.VFS.liberado(n); }).length;
      var e = ARG.VFS.emails().filter(ARG.VFS.emailVisivel).length;
      return v + ':' + e;
    }
    var antes = assinatura();
    setInterval(function () {
      var agora = assinatura();
      if (agora !== antes) { antes = agora; U.emitir('vfs'); }
    }, 5000);
    U.on('vfs', function () { antes = assinatura(); });
  }

  function iniciar() {
    var cfg = ARG.dados.config;
    var site = cfg.site || {};
    ARG.Store.iniciar(site.chave_salvamento);
    contarVisita();
    document.title = site.titulo_aba || 'Sem título';
    document.documentElement.lang = site.idioma || 'pt-BR';

    ARG.Relogio.iniciar((cfg.mundo || {}).relogio);
    ARG.VFS.construir();
    ARG.Sons.iniciar(cfg.sons);

    var av = ARG.VFS.avisos();
    if (av.length) {
      console.groupCollapsed('[autor] Verificação do conteúdo: ' + av.length + ' item(ns)');
      av.forEach(function (a) { (a.nivel === 'erro' ? console.error : console.warn)(a.texto); });
      console.groupEnd();
    }

    mostrarErrosCarga()
      .then(ARG.Boot.iniciar)
      .then(function () {
        ARG.Desktop.montar();
        ARG.Perturbacoes.iniciar();
        ARG.Busca.preCarregar();
        vigiarLiberacoes();
        ARG.Abrir.doEndereco();
        window.addEventListener('hashchange', ARG.Abrir.doEndereco);
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
