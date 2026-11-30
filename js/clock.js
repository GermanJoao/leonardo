/*
 * clock.js — relógio fictício. A data/hora real do visitante nunca aparece.
 *   modo "fixo":  a hora fica parada em "inicio".
 *   modo "corre": começa em "inicio" e anda em tempo real enquanto a página está aberta.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  var inicio = new Date(2017, 0, 1, 12, 0, 0);
  var modo = 'fixo';
  var carregadoEm = Date.now();

  var Relogio = {
    iniciar: function (cfg) {
      cfg = cfg || {};
      var d = U.lerData(cfg.inicio || '');
      if (d) inicio = d;
      modo = cfg.modo === 'corre' ? 'corre' : 'fixo';
      carregadoEm = Date.now();
      setInterval(function () { U.emitir('relogio', Relogio.agora()); }, 1000);
    },
    agora: function () {
      if (modo === 'fixo') return new Date(inicio.getTime());
      return new Date(inicio.getTime() + (Date.now() - carregadoEm));
    }
  };

  ARG.Relogio = Relogio;
})();
