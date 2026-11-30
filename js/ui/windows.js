/*
 * windows.js — gerenciador de janelas.
 * Tela larga: janelas arrastáveis/redimensionáveis, várias ao mesmo tempo.
 * Tela estreita (< 720 px): uma janela por vez, em tela cheia, com "voltar".
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  var MAX = 8;
  var camada = null;
  var janelas = [];
  var zTopo = 10;
  var cascata = 0;

  function areaRect() {
    return camada.getBoundingClientRect();
  }

  function atualizarHash() {
    var f = Janelas.focada();
    var h = f && f.hash ? '#' + f.hash : '';
    if (location.hash !== h) {
      try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) { /* ok */ }
    }
  }

  function criar(op) {
    var jan = {
      id: op.id || ('j' + Date.now() + Math.random()),
      titulo: op.titulo || '',
      icone: op.icone || 'documento',
      corIcone: op.corIcone,
      hash: op.hash || '',
      aoFechar: op.aoFechar,
      minimizada: false,
      maximizada: false
    };

    var btVoltar = U.el('button', { class: 'jb jb-voltar', type: 'button', 'aria-label': 'Voltar', title: 'Voltar' }, ARG.Icones.svg('voltar'));
    var tituloEl = U.el('span', { class: 'janela-titulo-texto', text: jan.titulo });
    var btMin = U.el('button', { class: 'jb', type: 'button', 'aria-label': 'Minimizar', title: 'Minimizar' }, ARG.Icones.svg('minimizar'));
    var btMax = U.el('button', { class: 'jb', type: 'button', 'aria-label': 'Maximizar', title: 'Maximizar' }, ARG.Icones.svg('maximizar'));
    var btFechar = U.el('button', { class: 'jb jb-fechar', type: 'button', 'aria-label': 'Fechar', title: 'Fechar' }, ARG.Icones.svg('fechar'));

    var barra = U.el('div', { class: 'janela-barra' }, [
      btVoltar,
      ARG.Icones.tango(jan.icone, 16, 'janela-icone'),
      tituloEl,
      U.el('div', { class: 'janela-controles' }, [btMin, btMax, btFechar])
    ]);
    var corpo = U.el('div', { class: 'janela-corpo' });
    var alca = U.el('div', { class: 'janela-alca', 'aria-hidden': 'true' });
    var el = U.el('section', {
      class: 'janela abrindo' + (op.classe ? ' ' + op.classe : ''),
      'aria-label': jan.titulo, tabindex: '-1'
    }, [barra, corpo, alca]);

    if (op.conteudo) corpo.appendChild(op.conteudo);

    jan.el = el;
    jan.corpo = corpo;
    jan.fechar = function () { Janelas.fechar(jan); };
    jan.focar = function () { Janelas.focar(jan); };
    jan.definirTitulo = function (t) {
      jan.titulo = t; tituloEl.textContent = t; el.setAttribute('aria-label', t);
      U.emitir('janelas');
    };
    jan.definirHash = function (h) { jan.hash = h || ''; if (Janelas.focada() === jan) atualizarHash(); };

    // posição e tamanho iniciais
    var r = areaRect();
    var w = Math.min(op.largura || 760, r.width - 20);
    var h = Math.min(op.altura || 500, r.height - 20);
    var x = 40 + (cascata % 6) * 28;
    var y = 24 + (cascata % 6) * 26;
    cascata++;
    if (x + w > r.width) x = Math.max(0, (r.width - w) / 2);
    if (y + h > r.height) y = Math.max(0, (r.height - h) / 2);
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

    el.addEventListener('pointerdown', function () { Janelas.focar(jan); }, true);
    btFechar.addEventListener('click', function () { Janelas.fechar(jan); });
    btVoltar.addEventListener('click', function () { Janelas.fechar(jan); });
    btMin.addEventListener('click', function () { Janelas.minimizar(jan); });
    btMax.addEventListener('click', function () { Janelas.alternarMaximizar(jan); });
    barra.addEventListener('dblclick', function (e) {
      if (e.target.closest('button')) return;
      Janelas.alternarMaximizar(jan);
    });

    arrastar(jan, barra);
    redimensionar(jan, alca);

    setTimeout(function () { el.classList.remove('abrindo'); }, 20);
    return jan;
  }

  function arrastar(jan, barra) {
    var ini = null;
    barra.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button') || jan.maximizada || U.telaEstreita()) return;
      ini = { x: e.clientX, y: e.clientY, l: jan.el.offsetLeft, t: jan.el.offsetTop };
      barra.setPointerCapture(e.pointerId);
      jan.el.classList.add('arrastando');
    });
    barra.addEventListener('pointermove', function (e) {
      if (!ini) return;
      var r = areaRect();
      var l = ini.l + e.clientX - ini.x;
      var t = ini.t + e.clientY - ini.y;
      l = Math.min(Math.max(l, 80 - jan.el.offsetWidth), r.width - 80);
      t = Math.min(Math.max(t, 0), r.height - 34);
      jan.el.style.left = l + 'px';
      jan.el.style.top = t + 'px';
    });
    function soltar() { ini = null; jan.el.classList.remove('arrastando'); }
    barra.addEventListener('pointerup', soltar);
    barra.addEventListener('pointercancel', soltar);
  }

  function redimensionar(jan, alca) {
    var ini = null;
    alca.addEventListener('pointerdown', function (e) {
      if (jan.maximizada) return;
      e.preventDefault();
      ini = { x: e.clientX, y: e.clientY, w: jan.el.offsetWidth, h: jan.el.offsetHeight };
      alca.setPointerCapture(e.pointerId);
      jan.el.classList.add('arrastando');
    });
    alca.addEventListener('pointermove', function (e) {
      if (!ini) return;
      var r = areaRect();
      var w = Math.max(320, Math.min(ini.w + e.clientX - ini.x, r.width - jan.el.offsetLeft));
      var h = Math.max(200, Math.min(ini.h + e.clientY - ini.y, r.height - jan.el.offsetTop));
      jan.el.style.width = w + 'px';
      jan.el.style.height = h + 'px';
    });
    function soltar() { ini = null; jan.el.classList.remove('arrastando'); }
    alca.addEventListener('pointerup', soltar);
    alca.addEventListener('pointercancel', soltar);
  }

  var Janelas = {
    iniciar: function (el) { camada = el; },

    lista: function () { return janelas.slice(); },

    porId: function (id) {
      for (var i = 0; i < janelas.length; i++) if (janelas[i].id === id) return janelas[i];
      return null;
    },

    focada: function () {
      var melhor = null;
      janelas.forEach(function (j) {
        if (!j.minimizada && (!melhor || +j.el.style.zIndex > +melhor.el.style.zIndex)) melhor = j;
      });
      return melhor;
    },

    /** Abre uma janela nova ou foca a que já tem o mesmo id. */
    abrir: function (op) {
      var existente = op.id && Janelas.porId(op.id);
      if (existente) {
        if (op.conteudo) { U.limpar(existente.corpo).appendChild(op.conteudo); }
        if (op.titulo) existente.definirTitulo(op.titulo);
        if (op.hash !== undefined) existente.hash = op.hash;
        Janelas.restaurar(existente);
        return existente;
      }
      if (janelas.length >= MAX) {
        ARG.Dialogos.aviso('Há janelas demais abertas. Feche alguma antes de continuar.', 'Sistema');
        return null;
      }
      var jan = criar(op);
      janelas.push(jan);
      camada.appendChild(jan.el);
      Janelas.focar(jan);
      return jan;
    },

    focar: function (jan) {
      if (!jan) return;
      jan.minimizada = false;
      jan.el.classList.remove('minimizada');
      if (+jan.el.style.zIndex !== zTopo) jan.el.style.zIndex = ++zTopo;
      janelas.forEach(function (j) { j.el.classList.toggle('focada', j === jan); });
      atualizarHash();
      U.emitir('janelas');
    },

    restaurar: function (jan) { Janelas.focar(jan); },

    minimizar: function (jan) {
      jan.minimizada = true;
      jan.el.classList.add('minimizada');
      jan.el.classList.remove('focada');
      var f = Janelas.focada();
      if (f) Janelas.focar(f); else { atualizarHash(); U.emitir('janelas'); }
    },

    alternarMaximizar: function (jan) {
      jan.maximizada = !jan.maximizada;
      jan.el.classList.toggle('maximizada', jan.maximizada);
    },

    fechar: function (jan) {
      var i = janelas.indexOf(jan);
      if (i === -1) return;
      janelas.splice(i, 1);
      if (jan.aoFechar) try { jan.aoFechar(); } catch (e) { console.error(e); }
      // para vídeo/áudio que ainda estejam tocando
      jan.el.querySelectorAll('video, audio').forEach(function (m) { try { m.pause(); } catch (e) { /* ok */ } });
      jan.el.remove();
      var f = Janelas.focada();
      if (f) Janelas.focar(f); else { atualizarHash(); U.emitir('janelas'); }
    },

    fecharFocada: function () {
      var f = Janelas.focada();
      if (f) Janelas.fechar(f);
    },

    fecharTodas: function () {
      janelas.slice().forEach(Janelas.fechar);
      cascata = 0;
    },

    /** Clique no dock: foca, minimiza se já estiver na frente, ou restaura. */
    alternar: function (jan) {
      if (!jan.minimizada && Janelas.focada() === jan) Janelas.minimizar(jan);
      else Janelas.focar(jan);
    }
  };

  ARG.Janelas = Janelas;
})();
