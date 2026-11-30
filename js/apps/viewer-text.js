/* viewer-text.js — .txt (monoespaçado) e .md (leitura confortável). */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  ARG.Visualizadores = ARG.Visualizadores || {};

  ARG.Visualizadores.texto = function (no) {
    var md = no.ext === 'md';
    var area = U.el('div', { class: 'vis-texto ' + (md ? 'vis-md' : 'vis-txt'), tabindex: '0' },
      U.el('p', { class: 'carregando', text: 'Abrindo…' }));

    ARG.VFS.lerTexto(no).then(function (t) {
      if (md) {
        area.innerHTML = '<article class="md">' + ARG.MD.markdown(t) + '</article>';
      } else {
        var pre = U.el('pre');
        pre.innerHTML = ARG.MD.texto(t);
        U.limpar(area).appendChild(pre);
      }
      ARG.MD.ativarTarjas(area);
    }).catch(function () {
      U.limpar(area).appendChild(U.el('p', { class: 'vis-erro', text: 'Não foi possível abrir este arquivo.' }));
      if (U.abertoComoArquivo) {
        console.warn('[autor] "' + no.id + '": textos em arquivo separado só abrem com servidor. Escreva o texto em "texto:" ou use um servidor.');
      }
    });

    return { conteudo: area, largura: md ? 700 : 680, altura: 520 };
  };
})();
