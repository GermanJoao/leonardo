/* viewer-pdf.js — usa o leitor de PDF do próprio navegador, com opção de baixar. */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  ARG.Visualizadores = ARG.Visualizadores || {};

  ARG.Visualizadores.pdf = function (no) {
    var baixar = U.el('a', { class: 'bf bf-texto', href: no.fonte, download: no.nome, target: '_blank', rel: 'noopener' },
      [ARG.Icones.acao('baixar'), U.el('span', { text: 'Baixar' })]);
    var barra = U.el('div', { class: 'barra-ferramentas' }, [U.el('div', { class: 'grupo' }, baixar)]);
    var quadro = U.el('iframe', { class: 'vis-pdf', src: no.fonte, title: no.titulo });
    var aviso = U.el('p', { class: 'vis-nota', text: 'Se o documento não aparecer, use "Baixar".' });
    return {
      conteudo: U.el('div', { class: 'vis-pdf-raiz' }, [barra, quadro, aviso]),
      largura: 820, altura: 640
    };
  };
})();
