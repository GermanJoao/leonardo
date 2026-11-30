/*
 * markdown.js — renderização mínima e segura (nunca aceita HTML do texto).
 *
 * Suporta: # títulos, listas (- , * , 1.), > citação, --- linha, **negrito**, *itálico*.
 * Tarjas:
 *   [[texto]]   → tarja preta definitiva (o texto nem chega à página)
 *   [[[texto]]] → tarja que o visitante revela ao clicar (para enigmas)
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;

  function tarjas(htmlEscapado) {
    return htmlEscapado
      .replace(/\[\[\[([\s\S]+?)\]\]\]/g, function (_, t) {
        return '<span class="tarja revelavel" tabindex="0" role="button" aria-label="trecho coberto; ative para revelar">' + t + '</span>';
      })
      .replace(/\[\[([\s\S]+?)\]\]/g, function (_, t) {
        var n = Math.max(3, Math.min(60, t.replace(/&[a-z#0-9]+;/gi, 'x').length));
        return '<span class="tarja" aria-label="trecho censurado">' + new Array(n + 1).join('█') + '</span>';
      });
  }

  function inline(s) {
    s = tarjas(s);
    s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_\w])_([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');
    return s;
  }

  var MD = {
    /** Texto simples (.txt): só tarjas, mantendo quebras de linha. */
    texto: function (t) {
      return tarjas(U.escapar(t));
    },

    /** Markdown básico (.md, corpo de e-mail). */
    markdown: function (t) {
      var linhas = U.escapar(String(t).replace(/\r\n?/g, '\n')).split('\n');
      var out = [], para = [], lista = null, cit = [];

      function fecharPara() {
        if (para.length) { out.push('<p>' + inline(para.join('<br>')) + '</p>'); para = []; }
      }
      function fecharLista() {
        if (lista) { out.push('<' + lista.tipo + '>' + lista.itens.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</' + lista.tipo + '>'); lista = null; }
      }
      function fecharCit() {
        if (cit.length) { out.push('<blockquote>' + MD.markdown(cit.join('\n').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')) + '</blockquote>'); cit = []; }
      }
      function fecharTudo() { fecharPara(); fecharLista(); fecharCit(); }

      linhas.forEach(function (l) {
        var m;
        if (/^&gt;\s?/.test(l)) { fecharPara(); fecharLista(); cit.push(l.replace(/^&gt;\s?/, '')); return; }
        fecharCit();
        if (!l.trim()) { fecharPara(); fecharLista(); return; }
        if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) {
          fecharTudo();
          var n = Math.min(6, m[1].length + 1);
          out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>');
          return;
        }
        if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { fecharTudo(); out.push('<hr>'); return; }
        if ((m = /^\s*[-*+]\s+(.*)$/.exec(l))) {
          fecharPara();
          if (!lista || lista.tipo !== 'ul') { fecharLista(); lista = { tipo: 'ul', itens: [] }; }
          lista.itens.push(m[1]); return;
        }
        if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(l))) {
          fecharPara();
          if (!lista || lista.tipo !== 'ol') { fecharLista(); lista = { tipo: 'ol', itens: [] }; }
          lista.itens.push(m[1]); return;
        }
        fecharLista();
        para.push(l);
      });
      fecharTudo();
      return out.join('\n');
    },

    /** Liga o clique das tarjas reveláveis dentro de um elemento. */
    ativarTarjas: function (raiz) {
      raiz.querySelectorAll('.tarja.revelavel').forEach(function (t) {
        function revelar() { t.classList.add('revelada'); t.removeAttribute('role'); t.setAttribute('aria-label', ''); }
        t.addEventListener('click', revelar);
        t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revelar(); } });
      });
    }
  };

  ARG.MD = MD;
})();
