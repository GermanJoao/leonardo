/* viewer-video.js — <video> nativo, capa (poster), legendas .vtt, sem reprodução automática. */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  ARG.Visualizadores = ARG.Visualizadores || {};

  function transcricao(no) {
    if (!no.transcricao) return null;
    var painel = U.el('div', { class: 'vis-transcricao', hidden: true, tabindex: '0' });
    painel.innerHTML = ARG.MD.texto(no.transcricao);
    ARG.MD.ativarTarjas(painel);
    var bt = U.el('button', { class: 'bf bf-texto', type: 'button', 'aria-pressed': 'false' },
      [ARG.Icones.acao('transcricao'), U.el('span', { text: 'Transcrição' })]);
    bt.addEventListener('click', function () {
      painel.hidden = !painel.hidden;
      bt.setAttribute('aria-pressed', String(!painel.hidden));
    });
    return { botao: bt, painel: painel };
  }
  ARG.Visualizadores._transcricao = transcricao;

  ARG.Visualizadores.video = function (no) {
    var v = U.el('video', { controls: true, preload: 'metadata', playsinline: true, poster: no.poster || null });
    v.appendChild(U.el('source', { src: no.fonte }));
    no.legendas.forEach(function (l, i) {
      v.appendChild(U.el('track', { kind: 'subtitles', src: l.url, srclang: l.idioma, label: l.rotulo, default: i === 0 }));
    });
    var erro = U.el('p', { class: 'vis-erro', hidden: true, text: 'Não foi possível reproduzir este vídeo.' });
    v.addEventListener('error', function () { erro.hidden = false; v.hidden = true; }, true);
    var palco = U.el('div', { class: 'vis-video-palco' }, [v, erro]);
    var t = transcricao(no);
    var raiz = U.el('div', { class: 'vis-video' }, [
      t ? U.el('div', { class: 'barra-ferramentas' }, U.el('div', { class: 'grupo' }, t.botao)) : null,
      U.el('div', { class: 'vis-meio' }, [palco, t ? t.painel : null])
    ]);
    return { conteudo: raiz, largura: 800, altura: 520 };
  };
})();
