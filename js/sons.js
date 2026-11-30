/*
 * sons.js — sons de interface. Desligados por padrão (config.sons.ativos).
 * Só tocam depois que o visitante interage com a página. Volume baixo.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  var cfg = {}, ambiente = null, liberado = false;

  function url(rel) { return rel ? U.urlArquivo('conteudo/' + String(rel).replace(/^\/+/, '')) : null; }
  function mudo() { return !!ARG.Store.get('mudo', false); }
  function volume() { return typeof cfg.volume === 'number' ? Math.max(0, Math.min(1, cfg.volume)) : 0.3; }

  var Sons = {
    ativos: function () { return !!cfg.ativos; },

    iniciar: function (c) {
      cfg = c || {};
      if (!cfg.ativos) return;
      function primeiro() {
        liberado = true;
        document.removeEventListener('pointerdown', primeiro, true);
        document.removeEventListener('keydown', primeiro, true);
        Sons.ambiente();
      }
      document.addEventListener('pointerdown', primeiro, true);
      document.addEventListener('keydown', primeiro, true);
    },

    ambiente: function () {
      if (!cfg.ativos || !cfg.ambiente || !liberado) return;
      if (!ambiente) {
        ambiente = new Audio(url(cfg.ambiente));
        ambiente.loop = true;
        ambiente.volume = volume() * 0.6;
      }
      if (mudo()) ambiente.pause();
      else ambiente.play().catch(function () { /* navegador bloqueou */ });
    },

    alternarMudo: function () {
      ARG.Store.set('mudo', !mudo());
      Sons.ambiente();
      U.emitir('som');
      return mudo();
    },

    mudo: mudo,

    clique: function () {
      if (!cfg.ativos || !cfg.clique || !liberado || mudo()) return;
      Sons.tocar(cfg.clique, volume() * 0.5);
    },

    tocar: function (arquivo, vol) {
      if (!cfg.ativos || !arquivo || !liberado || mudo()) return;
      try {
        var a = new Audio(url(arquivo));
        a.volume = vol != null ? vol : volume();
        a.play().catch(function () { /* ok */ });
      } catch (e) { /* ok */ }
    },

    parar: function () { if (ambiente) ambiente.pause(); }
  };

  ARG.Sons = Sons;
})();
