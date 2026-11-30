/* viewer-audio.js — <audio> nativo, visual simples, sem reprodução automática. */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  ARG.Visualizadores = ARG.Visualizadores || {};

  ARG.Visualizadores.audio = function (no) {
    var a = U.el('audio', { controls: true, preload: 'metadata', src: no.fonte });
    var erro = U.el('p', { class: 'vis-erro', hidden: true, text: 'Não foi possível reproduzir este áudio.' });
    a.addEventListener('error', function () { erro.hidden = false; });
    var t = ARG.Visualizadores._transcricao(no);
    var raiz = U.el('div', { class: 'vis-audio' }, [
      U.el('div', { class: 'vis-audio-cartao' }, [
        ARG.Icones.ladrilho('audio', 64),
        U.el('div', { class: 'vis-audio-nome', text: no.titulo }),
        a, erro,
        t ? t.botao : null
      ]),
      t ? t.painel : null
    ]);
    return { conteudo: raiz, largura: 520, altura: t ? 460 : 300 };
  };
})();
