/*
 * desktop.js — área de trabalho: barra de status no topo, papel de parede,
 * ícones, notas adesivas, dock embaixo e o painel de aplicativos.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n) { return ARG.Icones.svg(n); };
  var tela = null, painel = null, dockJanelas = null, tituloFoco = null;

  var APPS_PADRAO = [
    { rotulo: 'Arquivos', icone: 'explorador', abre: { tipo: 'app', app: 'explorador' } },
    { rotulo: 'E-mail', icone: 'email', abre: { tipo: 'app', app: 'email' } },
    { rotulo: 'Navegador', icone: 'navegador', abre: { tipo: 'app', app: 'navegador' } },
    { rotulo: 'Buscar', icone: 'busca', abre: { tipo: 'app', app: 'busca' } },
    { rotulo: 'Lixeira', icone: 'lixeira', abre: { tipo: 'app', app: 'lixeira' } }
  ];

  function cfg() { return ARG.dados.config; }

  /** Remove atalhos de apps desligados em config.apps. */
  function filtrarApps(lista) {
    var ativos = cfg().apps || {};
    return (lista || []).filter(function (a) {
      if (!a.abre || a.abre.tipo !== 'app') return true;
      var nome = a.abre.app === 'navegador' ? 'historico_navegador' : a.abre.app;
      return ativos[nome] !== false;
    });
  }

  function iconeAtalho(a, px) {
    if (a.abre && a.abre.tipo === 'arquivo') {
      var no = ARG.VFS.encontrar(a.abre.caminho);
      if (no && !a.icone) return ARG.Icones.item(no, px);
    }
    var nome = a.icone || (a.abre && a.abre.tipo === 'app' ? ARG.Abrir.iconeApp(a.abre.app) : 'pasta');
    if (nome === 'lixeira' && ARG.VFS.itensNaLixeira().length) nome = 'lixeira-cheia';
    return ARG.Icones.ladrilho(nome, px);
  }

  // ---------- barra do topo ----------
  function barraTopo() {
    tituloFoco = U.el('span', { class: 'topo-titulo' });
    var relogio = U.el('button', { type: 'button', class: 'topo-relogio' });
    function atualizar() {
      var d = ARG.Relogio.agora();
      relogio.textContent = U.formatarHora(d);
      relogio.title = U.formatarDataLonga(d);
      relogio.setAttribute('aria-label', 'Relógio: ' + U.formatarHora(d) + ', ' + U.formatarDataLonga(d));
    }
    atualizar();
    U.on('relogio', atualizar);
    relogio.addEventListener('click', alternarPainel);

    var direita = U.el('div', { class: 'topo-status' });

    if (cfg().modo_autor) {
      var av = ARG.VFS.avisos();
      var erros = av.filter(function (a) { return a.nivel === 'erro'; }).map(function (a) { return a.texto; });
      var outros = av.filter(function (a) { return a.nivel !== 'erro'; }).map(function (a) { return a.texto; });
      var bt = U.el('button', { type: 'button', class: 'topo-autor' + (erros.length ? ' com-erro' : ''), title: 'Verificação do conteúdo (modo autor)' },
        [ARG.Icones.tango(erros.length ? 'erro' : 'aviso', 16), U.el('span', { text: erros.length ? erros.length + ' erro(s)' : (outros.length ? outros.length + ' aviso(s)' : 'OK') })]);
      bt.addEventListener('click', function () { ARG.Dialogos.avisosAutor(erros, outros); });
      direita.appendChild(bt);
    }

    if (ARG.Sons.ativos()) {
      var som = U.el('button', { type: 'button', class: 'topo-ico', 'aria-label': 'Som' });
      var desenharSom = function () {
        U.limpar(som).appendChild(ARG.Icones.tango(ARG.Sons.mudo() ? 'mudo' : 'som', 16));
        som.setAttribute('aria-pressed', String(!ARG.Sons.mudo()));
        som.title = ARG.Sons.mudo() ? 'Ativar som' : 'Silenciar';
      };
      desenharSom();
      som.addEventListener('click', function () { ARG.Sons.alternarMudo(); });
      U.on('som', desenharSom);
      direita.appendChild(som);
    }

    direita.appendChild(U.el('span', { class: 'topo-ico', 'aria-hidden': 'true' }, ARG.Icones.tango('wifi', 16)));
    direita.appendChild(U.el('span', { class: 'topo-ico', 'aria-hidden': 'true' }, ARG.Icones.tango('bateria', 16)));
    direita.appendChild(relogio);

    return U.el('header', { class: 'barra-topo' }, [
      U.el('div', { class: 'topo-esq' }, [tituloFoco]),
      direita
    ]);
  }

  // ---------- área de trabalho ----------
  function areaTrabalho() {
    var ad = cfg().area_de_trabalho || {};
    var papel = U.el('div', { class: 'papel-de-parede' });
    if (ad.papel_de_parede) {
      papel.style.backgroundImage = 'url("' + U.urlArquivo('conteudo/' + String(ad.papel_de_parede).replace(/^\/+/, '')) + '")';
      papel.classList.add('com-imagem');
    }

    var icones = U.el('div', { class: 'icones-desktop', role: 'list', 'aria-label': 'Área de trabalho' });
    filtrarApps(ad.icones || []).forEach(function (a) {
      var b = U.el('button', { type: 'button', class: 'icone-desktop', role: 'listitem' }, [
        iconeAtalho(a, 48), U.el('span', { class: 'rotulo', text: a.rotulo })
      ]);
      b.addEventListener('dblclick', function () { if (!U.toqueGrosso()) ARG.Abrir.alvo(a.abre); });
      b.addEventListener('click', function () {
        icones.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
        if (U.toqueGrosso()) ARG.Abrir.alvo(a.abre);
      });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ARG.Abrir.alvo(a.abre); } });
      icones.appendChild(b);
    });

    var notas = U.el('div', { class: 'notas-adesivas' });
    (ad.notas_adesivas || []).forEach(function (n) {
      var nota = U.el('div', { class: 'nota-adesiva' });
      nota.innerHTML = ARG.MD.texto(n.texto || '');
      ARG.MD.ativarTarjas(nota);
      nota.style.left = 'min(' + (Number(n.x) || 70) + '%, calc(100% - ' + ((Number(n.largura) || 170) + 12) + 'px))';
      nota.style.top = (Number(n.y) || 10) + '%';
      if (n.rotacao) nota.style.transform = 'rotate(' + Number(n.rotacao) + 'deg)';
      if (n.largura) nota.style.width = Number(n.largura) + 'px';
      notas.appendChild(nota);
    });

    var camadaJanelas = U.el('div', { id: 'janelas', class: 'camada-janelas' });
    painel = painelApps();

    var area = U.el('main', { id: 'area-trabalho', class: 'area-trabalho' }, [papel, icones, notas, camadaJanelas, painel]);
    area.addEventListener('pointerdown', function (e) {
      if (e.target === papel || e.target === area || e.target === icones) {
        icones.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); });
      }
    });
    ARG.Janelas.iniciar(camadaJanelas);
    return area;
  }

  // ---------- painel de aplicativos (abre pelo botão do canto do dock) ----------
  function painelApps() {
    var p = U.el('aside', { class: 'painel-apps', hidden: true, 'aria-label': 'Aplicativos' });
    return p;
  }

  function desenharPainel() {
    var m = cfg().maquina || {};
    var d = ARG.Relogio.agora();
    U.limpar(painel);

    var grade = U.el('div', { class: 'painel-grade' });
    filtrarApps(cfg().menu || APPS_PADRAO).forEach(function (a) {
      var b = U.el('button', { type: 'button', class: 'painel-app' }, [iconeAtalho(a, 48), U.el('span', { text: a.rotulo })]);
      b.addEventListener('click', function () { fecharPainel(); ARG.Abrir.alvo(a.abre); });
      grade.appendChild(b);
    });

    var recentes = U.el('div', { class: 'painel-recentes' }, U.el('h3', { text: 'Recentes' }));
    var lista = ARG.Store.get('recentes', []).map(function (k) { return ARG.VFS.encontrarPorId(k); })
      .filter(function (n) { return n && ARG.VFS.liberado(n) && !n.forcarOculto; });
    if (!lista.length) recentes.appendChild(U.el('p', { class: 'vazio', text: 'Nenhum arquivo aberto recentemente.' }));
    lista.forEach(function (n) {
      var b = U.el('button', { type: 'button', class: 'painel-recente' }, [ARG.Icones.item(n, 22), U.el('span', { text: n.titulo })]);
      b.addEventListener('click', function () {
        fecharPainel();
        ARG.Abrir.no(n, { daLixeira: ARG.VFS.alcancavel(n, true) === 'lixeira' || ARG.VFS.naLixeira(n) });
      });
      recentes.appendChild(b);
    });

    var desligar = U.el('button', { type: 'button', class: 'painel-desligar' }, [ARG.Icones.tango('desligar', 16), U.el('span', { text: 'Desligar' })]);
    desligar.addEventListener('click', function () { fecharPainel(); Desktop.desligar(); });

    U.anexar(painel, [
      U.el('div', { class: 'painel-cab' }, [
        U.el('div', { class: 'painel-hora', text: U.formatarHora(d) }),
        U.el('div', { class: 'painel-data', text: U.formatarDataLonga(d) }),
        U.el('div', { class: 'painel-usuario' }, [ARG.Icones.tango('usuario', 16), U.el('span', { text: m.nome_exibicao || m.usuario || '' })])
      ]),
      grade,
      recentes,
      U.el('div', { class: 'painel-rodape' }, desligar)
    ]);
  }

  function alternarPainel() {
    if (painel.hidden) abrirPainel(); else fecharPainel();
  }
  function abrirPainel() {
    desenharPainel();
    painel.hidden = false;
    tela.querySelector('.dock-menu').setAttribute('aria-expanded', 'true');
    var f = painel.querySelector('button');
    if (f) f.focus();
    setTimeout(function () { document.addEventListener('pointerdown', foraPainel, true); }, 0);
  }
  function fecharPainel() {
    if (!painel || painel.hidden) return;
    painel.hidden = true;
    tela.querySelector('.dock-menu').setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', foraPainel, true);
  }
  function foraPainel(e) {
    if (!e.target.closest('.painel-apps') && !e.target.closest('.dock-menu') && !e.target.closest('.topo-relogio')) fecharPainel();
  }

  // ---------- dock ----------
  function dock() {
    var menu = U.el('button', { type: 'button', class: 'dock-canto dock-menu', 'aria-label': 'Aplicativos', 'aria-expanded': 'false', title: 'Aplicativos' }, I('grade'));
    menu.addEventListener('click', alternarPainel);
    var mais = U.el('button', { type: 'button', class: 'dock-canto dock-mais', 'aria-label': 'Buscar', title: 'Buscar' }, I('mais'));
    mais.addEventListener('click', function () { ARG.Abrir.app('busca'); });

    var fixos = U.el('div', { class: 'dock-fixos' });
    filtrarApps(cfg().dock || APPS_PADRAO).forEach(function (a) {
      var b = U.el('button', { type: 'button', class: 'dock-item', title: a.rotulo, 'aria-label': a.rotulo }, iconeAtalho(a, 32));
      b.addEventListener('click', function () { fecharPainel(); ARG.Abrir.alvo(a.abre); });
      fixos.appendChild(b);
    });

    dockJanelas = U.el('div', { class: 'dock-janelas', role: 'toolbar', 'aria-label': 'Janelas abertas' });

    return U.el('nav', { class: 'dock', 'aria-label': 'Dock' }, [
      menu,
      U.el('div', { class: 'dock-centro' }, [U.el('div', { class: 'dock-trilho' }, [fixos, dockJanelas])]),
      mais
    ]);
  }

  function atualizarDock() {
    if (!dockJanelas) return;
    U.limpar(dockJanelas);
    var lista = ARG.Janelas.lista();
    var focada = ARG.Janelas.focada();
    dockJanelas.classList.toggle('vazia', !lista.length);
    lista.forEach(function (j) {
      var b = U.el('button', {
        type: 'button', class: 'dock-janela' + (j === focada ? ' ativa' : '') + (j.minimizada ? ' minimizada' : ''),
        title: j.titulo, 'aria-label': j.titulo + (j.minimizada ? ' (minimizada)' : '')
      }, [ARG.Icones.tango(j.icone, 16), U.el('span', { text: j.titulo })]);
      b.addEventListener('click', function () { fecharPainel(); ARG.Janelas.alternar(j); });
      dockJanelas.appendChild(b);
    });
    tituloFoco.textContent = focada ? focada.titulo : '';
  }

  // ---------- teclado ----------
  function teclado(e) {
    if (!tela) return;
    if (ARG.Dialogos.abertos()) return;
    if (e.key === 'Escape') {
      if (painel && !painel.hidden) { fecharPainel(); return; }
      if (document.fullscreenElement) return;
      if (e.target.closest && e.target.closest('input, textarea')) { e.target.blur(); return; }
      ARG.Janelas.fecharFocada();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      ARG.Abrir.app('busca');
    }
  }

  function modoEstreito() {
    if (tela) tela.classList.toggle('modo-estreito', U.telaEstreita());
  }

  var Desktop = {
    montar: function () {
      tela = U.el('div', { class: 'desktop' }, [barraTopo(), areaTrabalho(), dock()]);
      document.getElementById('app').appendChild(tela);
      modoEstreito();
      window.matchMedia('(max-width: 719px)').addEventListener
        ? window.matchMedia('(max-width: 719px)').addEventListener('change', modoEstreito)
        : window.matchMedia('(max-width: 719px)').addListener(modoEstreito);
      U.on('janelas', atualizarDock);
      U.on('recentes', function () { if (!painel.hidden) desenharPainel(); });
      document.addEventListener('keydown', teclado);
      atualizarDock();
    },

    desligar: function () {
      ARG.Janelas.fecharTodas();
      ARG.Sons.parar();
      ARG.Store.sessao.remover('logado');
      document.removeEventListener('keydown', teclado);
      if (tela) tela.remove();
      tela = null;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ok */ }
      ARG.Boot.login().then(function () { Desktop.montar(); ARG.Sons.ambiente(); });
    }
  };

  ARG.Desktop = Desktop;
})();
