/* util.js — funções pequenas usadas pelo motor inteiro. */
(function () {
  'use strict';

  var U = {};

  /** Cria um elemento: U.el('div', {class:'x', onclick: fn}, [filhos ou texto]) */
  U.el = function (tag, attrs, filhos) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    U.anexar(e, filhos);
    return e;
  };

  U.anexar = function (e, filhos) {
    if (filhos === null || filhos === undefined) return e;
    if (!Array.isArray(filhos)) filhos = [filhos];
    filhos.forEach(function (f) {
      if (f === null || f === undefined || f === false) return;
      e.appendChild(typeof f === 'string' || typeof f === 'number' ? document.createTextNode(String(f)) : f);
    });
    return e;
  };

  U.limpar = function (e) {
    while (e.firstChild) e.removeChild(e.firstChild);
    return e;
  };

  U.escapar = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  /** Minúsculas, sem acentos, espaços normalizados: usado em busca e senhas. */
  U.normalizar = function (s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  };

  /** Chave de caminho que ignora maiúsculas e formas diferentes de acento. */
  U.chaveCaminho = function (caminho) {
    return String(caminho || '').normalize('NFC').toLowerCase().replace(/\/+$/, '') || '/';
  };

  U.juntarCaminho = function (pasta, nome) {
    return (pasta === '/' ? '' : pasta) + '/' + nome;
  };

  U.extensao = function (nome) {
    var m = /\.([^./]+)$/.exec(nome || '');
    return m ? m[1].toLowerCase() : '';
  };

  /** Converte o texto de um caminho relativo para URL, codificando cada pedaço. */
  U.urlArquivo = function (relativo) {
    if (/^(https?:|data:|blob:)/i.test(relativo)) return relativo;
    return relativo.split('/').map(function (seg) {
      return seg === '' || seg === '.' || seg === '..' ? seg : encodeURIComponent(seg);
    }).join('/');
  };

  U.abertoComoArquivo = location.protocol === 'file:';

  var RE_DATA = /^(\d{4})-(\d{2})-(\d{2})(?:[T _](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;

  /** Aceita "2011-06-02", "2011-06-02 09:14", "2011-06-02T09:14:00". Devolve Date ou null. */
  U.lerData = function (texto) {
    if (texto instanceof Date) return texto;
    if (typeof texto !== 'string') return null;
    var m = RE_DATA.exec(texto.trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    if (d.getMonth() !== +m[2] - 1) return null; // 31/02 etc.
    return d;
  };

  /** Data no começo do nome: 2012-03-04_relato.txt ou 2012-03-04_2215_relato.txt */
  U.dataDoNome = function (nome) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:_(\d{2})(\d{2}))?(?=[_ .-])/.exec(nome || '');
    if (!m) return null;
    return U.lerData(m[1] + '-' + m[2] + '-' + m[3] + (m[4] ? ' ' + m[4] + ':' + m[5] : ''));
  };

  function dois(n) { return (n < 10 ? '0' : '') + n; }

  U.formatarData = function (d, comHora) {
    if (!d) return '—';
    var s = dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear();
    if (comHora !== false) s += ' ' + dois(d.getHours()) + ':' + dois(d.getMinutes());
    return s;
  };

  U.formatarHora = function (d) {
    return dois(d.getHours()) + ':' + dois(d.getMinutes());
  };

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira',
    'sexta-feira', 'sábado'];

  U.formatarDataLonga = function (d) {
    return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear();
  };

  U.formatarTamanho = function (bytes) {
    if (bytes == null || isNaN(bytes)) return '—';
    if (bytes < 1024) return bytes + ' bytes';
    var u = ['KB', 'MB', 'GB'], i = -1;
    do { bytes /= 1024; i++; } while (bytes >= 1024 && i < u.length - 1);
    return (bytes < 10 ? bytes.toFixed(1) : Math.round(bytes)).toString().replace('.', ',') + ' ' + u[i];
  };

  U.bytesDoTexto = function (t) {
    try { return new Blob([t]).size; } catch (e) { return t.length; }
  };

  U.telaEstreita = function () {
    return window.matchMedia('(max-width: 719px)').matches;
  };

  U.toqueGrosso = function () {
    return window.matchMedia('(pointer: coarse)').matches;
  };

  U.reduzirMovimento = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /** Ouvintes simples de eventos internos ('vfs', 'janelas', 'relogio'…). */
  var ouvintes = {};
  U.on = function (nome, fn) { (ouvintes[nome] = ouvintes[nome] || []).push(fn); };
  U.off = function (nome, fn) {
    ouvintes[nome] = (ouvintes[nome] || []).filter(function (f) { return f !== fn; });
  };
  U.emitir = function (nome, dado) {
    (ouvintes[nome] || []).slice().forEach(function (fn) {
      try { fn(dado); } catch (e) { console.error(e); }
    });
  };

  /** Lê um arquivo de texto do site (só funciona com servidor, não com file://). */
  U.buscarTexto = function (url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  };

  window.ARG.U = U;
})();
