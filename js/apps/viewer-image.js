/*
 * viewer-image.js — imagens com zoom (roda, pinça, botões), arrastar,
 * ajustar à janela, tela cheia, várias páginas (diário escaneado) e transcrição.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };
  ARG.Visualizadores = ARG.Visualizadores || {};

  ARG.Visualizadores.imagem = function (no) {
    var paginas = no.paginas || [no.fonte];
    var pag = 0;
    var escala = 1, x = 0, y = 0, ajustada = true;

    var img = U.el('img', { class: 'vis-img', alt: no.alt || no.titulo, draggable: 'false' });
    var palco = U.el('div', { class: 'vis-palco', tabindex: '0', 'aria-label': 'Imagem. Use + e - para zoom, setas para mover.' }, img);
    var erro = U.el('p', { class: 'vis-erro', hidden: true, text: 'Não foi possível abrir esta imagem.' });
    palco.appendChild(erro);

    var indicador = U.el('span', { class: 'vis-indicador', 'aria-live': 'polite' });
    var btAnt = U.el('button', { class: 'bf', type: 'button', title: 'Página anterior (←)', 'aria-label': 'Página anterior' }, I('voltar'));
    var btProx = U.el('button', { class: 'bf', type: 'button', title: 'Próxima página (→)', 'aria-label': 'Próxima página' }, I('avancar'));
    var btMenos = U.el('button', { class: 'bf', type: 'button', title: 'Diminuir zoom', 'aria-label': 'Diminuir zoom' }, I('zoommenos'));
    var btMais = U.el('button', { class: 'bf', type: 'button', title: 'Aumentar zoom', 'aria-label': 'Aumentar zoom' }, I('zoommais'));
    var btAjustar = U.el('button', { class: 'bf', type: 'button', title: 'Ajustar à janela', 'aria-label': 'Ajustar à janela' }, I('ajustar'));
    var btCheia = U.el('button', { class: 'bf', type: 'button', title: 'Tela cheia', 'aria-label': 'Tela cheia' }, I('telacheia'));
    var btTrans = no.transcricao ? U.el('button', { class: 'bf bf-texto', type: 'button', 'aria-pressed': 'false' }, [I('transcricao'), U.el('span', { text: 'Transcrição' })]) : null;
    var zoomTexto = U.el('span', { class: 'vis-zoom' });

    var barra = U.el('div', { class: 'barra-ferramentas' }, [
      paginas.length > 1 ? U.el('div', { class: 'grupo' }, [btAnt, indicador, btProx]) : null,
      U.el('div', { class: 'grupo' }, [btMenos, zoomTexto, btMais, btAjustar, btCheia]),
      btTrans ? U.el('div', { class: 'grupo' }, btTrans) : null
    ]);
    var trans = U.el('div', { class: 'vis-transcricao', hidden: true, tabindex: '0' });
    if (no.transcricao) {
      trans.innerHTML = ARG.MD.texto(no.transcricao);
      ARG.MD.ativarTarjas(trans);
    }
    var raiz = U.el('div', { class: 'vis-imagem' }, [barra, U.el('div', { class: 'vis-meio' }, [palco, trans])]);

    function aplicar() {
      img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + escala + ')';
      zoomTexto.textContent = Math.round(escala * 100) + '%';
    }

    function ajustar() {
      if (!img.naturalWidth) return;
      var r = palco.getBoundingClientRect();
      if (!r.width || !r.height) return;
      escala = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight, 1) || 1;
      x = (r.width - img.naturalWidth * escala) / 2;
      y = (r.height - img.naturalHeight * escala) / 2;
      ajustada = true;
      aplicar();
    }

    function zoom(fator, cx, cy) {
      var r = palco.getBoundingClientRect();
      if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
      var nova = Math.min(8, Math.max(0.05, escala * fator));
      x = cx - (cx - x) * (nova / escala);
      y = cy - (cy - y) * (nova / escala);
      escala = nova;
      ajustada = false;
      aplicar();
    }

    function carregar(i) {
      pag = Math.max(0, Math.min(paginas.length - 1, i));
      erro.hidden = true;
      img.hidden = false;
      img.src = paginas[pag];
      indicador.textContent = 'Página ' + (pag + 1) + ' de ' + paginas.length;
      btAnt.disabled = pag === 0;
      btProx.disabled = pag === paginas.length - 1;
    }

    img.addEventListener('load', ajustar);
    img.addEventListener('error', function () { img.hidden = true; erro.hidden = false; });

    btAnt.addEventListener('click', function () { carregar(pag - 1); });
    btProx.addEventListener('click', function () { carregar(pag + 1); });
    btMais.addEventListener('click', function () { zoom(1.25); });
    btMenos.addEventListener('click', function () { zoom(0.8); });
    btAjustar.addEventListener('click', ajustar);
    btCheia.addEventListener('click', function () {
      var alvo = raiz;
      if (document.fullscreenElement) document.exitFullscreen();
      else if (alvo.requestFullscreen) alvo.requestFullscreen().catch(function () { /* ok */ });
      else if (alvo.webkitRequestFullscreen) alvo.webkitRequestFullscreen();
    });
    if (btTrans) btTrans.addEventListener('click', function () {
      trans.hidden = !trans.hidden;
      btTrans.setAttribute('aria-pressed', String(!trans.hidden));
      setTimeout(function () { if (ajustada) ajustar(); }, 0);
    });

    // roda do mouse
    palco.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = palco.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    // arrastar e pinça
    var ponteiros = {};
    var ultimo = null, distInicial = 0, escalaInicial = 1;
    palco.addEventListener('pointerdown', function (e) {
      palco.setPointerCapture(e.pointerId);
      ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ponteiros);
      if (ids.length === 2) {
        var a = ponteiros[ids[0]], b = ponteiros[ids[1]];
        distInicial = Math.hypot(a.x - b.x, a.y - b.y);
        escalaInicial = escala;
      }
      ultimo = { x: e.clientX, y: e.clientY };
      palco.classList.add('movendo');
    });
    palco.addEventListener('pointermove', function (e) {
      if (!ponteiros[e.pointerId]) return;
      ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ponteiros);
      if (ids.length === 2) {
        var a = ponteiros[ids[0]], b = ponteiros[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        var r = palco.getBoundingClientRect();
        if (distInicial > 0) zoom((escalaInicial * d / distInicial) / escala, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      } else if (ultimo) {
        x += e.clientX - ultimo.x;
        y += e.clientY - ultimo.y;
        ultimo = { x: e.clientX, y: e.clientY };
        ajustada = false;
        aplicar();
      }
    });
    function soltar(e) {
      delete ponteiros[e.pointerId];
      var ids = Object.keys(ponteiros);
      ultimo = ids.length === 1 ? ponteiros[ids[0]] : null;
      if (!ids.length) palco.classList.remove('movendo');
    }
    palco.addEventListener('pointerup', soltar);
    palco.addEventListener('pointercancel', soltar);
    palco.addEventListener('dblclick', function (e) {
      var r = palco.getBoundingClientRect();
      if (ajustada) zoom(2, e.clientX - r.left, e.clientY - r.top); else ajustar();
    });

    raiz.addEventListener('keydown', function (e) {
      if (e.target.closest('input')) return;
      if (e.key === 'ArrowLeft' && paginas.length > 1) { e.preventDefault(); carregar(pag - 1); }
      else if (e.key === 'ArrowRight' && paginas.length > 1) { e.preventDefault(); carregar(pag + 1); }
      else if (e.key === '+' || e.key === '=') zoom(1.25);
      else if (e.key === '-') zoom(0.8);
      else if (e.key === '0') ajustar();
    });

    if (window.ResizeObserver) {
      new ResizeObserver(function () { if (ajustada) ajustar(); }).observe(palco);
    }

    carregar(0);
    return { conteudo: raiz, largura: 820, altura: 600 };
  };
})();
