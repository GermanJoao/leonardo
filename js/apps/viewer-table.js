/* viewer-table.js — .csv em tabela rolável, cabeçalho fixo, ordenar por coluna. */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  ARG.Visualizadores = ARG.Visualizadores || {};

  /** CSV tolerante: aspas, vírgulas/quebras dentro de aspas, separador "," ou ";". */
  function lerCSV(t) {
    t = t.replace(/^﻿/, '');
    var primeira = t.split('\n')[0] || '';
    var sep = (primeira.split(';').length > primeira.split(',').length) ? ';' : ',';
    var linhas = [], linha = [], campo = '', aspas = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (aspas) {
        if (c === '"') {
          if (t[i + 1] === '"') { campo += '"'; i++; } else aspas = false;
        } else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === sep) { linha.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && t[i + 1] === '\n') i++;
        linha.push(campo); campo = '';
        if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
        linha = [];
      } else campo += c;
    }
    linha.push(campo);
    if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
    return linhas;
  }

  function valorOrdenacao(s) {
    var limpo = String(s).trim().replace(/\./g, '').replace(',', '.');
    if (/^-?\d+(\.\d+)?$/.test(limpo)) return { n: parseFloat(limpo) };
    var d = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s);
    if (d) return { n: new Date(+d[3], +d[2] - 1, +d[1]).getTime() };
    return { s: U.normalizar(s) };
  }

  ARG.Visualizadores.tabela = function (no) {
    var raiz = U.el('div', { class: 'vis-tabela', tabindex: '0' }, U.el('p', { class: 'carregando', text: 'Abrindo…' }));

    ARG.VFS.lerTexto(no).then(function (t) {
      var linhas = lerCSV(t);
      if (!linhas.length) { U.limpar(raiz).appendChild(U.el('p', { class: 'vis-nota', text: '(vazio)' })); return; }
      var cab = linhas[0], dados = linhas.slice(1);
      var col = -1, asc = true;
      var tabela = U.el('table');
      var thead = U.el('thead'), tbody = U.el('tbody');
      var trCab = U.el('tr');
      cab.forEach(function (c, i) {
        var bt = U.el('button', { type: 'button', text: c || ' ' });
        var th = U.el('th', { scope: 'col', 'aria-sort': 'none' }, bt);
        bt.addEventListener('click', function () {
          asc = col === i ? !asc : true; col = i;
          trCab.querySelectorAll('th').forEach(function (x) { x.setAttribute('aria-sort', 'none'); });
          th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
          dados.sort(function (a, b) {
            var va = valorOrdenacao(a[i] || ''), vb = valorOrdenacao(b[i] || '');
            var r;
            if (va.n != null && vb.n != null) r = va.n - vb.n;
            else r = String(va.s != null ? va.s : va.n).localeCompare(String(vb.s != null ? vb.s : vb.n), 'pt-BR', { numeric: true });
            return asc ? r : -r;
          });
          corpo();
        });
        trCab.appendChild(th);
      });
      thead.appendChild(trCab);
      function corpo() {
        U.limpar(tbody);
        dados.forEach(function (l) {
          var tr = U.el('tr');
          for (var i = 0; i < cab.length; i++) tr.appendChild(U.el('td', { text: l[i] != null ? l[i] : '' }));
          tbody.appendChild(tr);
        });
      }
      corpo();
      tabela.appendChild(thead);
      tabela.appendChild(tbody);
      U.limpar(raiz).appendChild(tabela);
    }).catch(function () {
      U.limpar(raiz).appendChild(U.el('p', { class: 'vis-erro', text: 'Não foi possível abrir este arquivo.' }));
    });

    return { conteudo: raiz, largura: 760, altura: 480 };
  };
})();
