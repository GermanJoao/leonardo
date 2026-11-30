/*
 * store.js — progresso do visitante (arquivos abertos, senhas acertadas,
 * visitas…). Usa localStorage quando possível; se estiver bloqueado,
 * guarda só na memória e o site continua funcionando.
 */
(function () {
  'use strict';

  var ARG = window.ARG;
  var memoria = {};
  var chave = 'arg_investigador_v1';
  var dados = {};

  function ler() {
    try {
      var bruto = window.localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : {};
    } catch (e) {
      return memoria[chave] || {};
    }
  }

  function gravar() {
    memoria[chave] = dados;
    try { window.localStorage.setItem(chave, JSON.stringify(dados)); } catch (e) { /* sem armazenamento */ }
  }

  var Store = {
    iniciar: function (chaveConfig) {
      if (chaveConfig) chave = chaveConfig;
      dados = ler() || {};
    },
    get: function (k, padrao) {
      return Object.prototype.hasOwnProperty.call(dados, k) ? dados[k] : padrao;
    },
    set: function (k, v) {
      dados[k] = v;
      gravar();
    },
    /** Listas sem repetição (ex.: arquivos abertos). */
    tem: function (k, v) {
      return (dados[k] || []).indexOf(v) !== -1;
    },
    adicionar: function (k, v) {
      var l = dados[k] || [];
      if (l.indexOf(v) === -1) {
        l.push(v);
        dados[k] = l;
        gravar();
        return true;
      }
      return false;
    },
    remover: function (k, v) {
      var l = dados[k] || [];
      var i = l.indexOf(v);
      if (i !== -1) { l.splice(i, 1); gravar(); }
    },
    apagarTudo: function () {
      dados = {};
      gravar();
    },
    sessao: {
      get: function (k) {
        try { return window.sessionStorage.getItem(chave + ':' + k); } catch (e) { return memoria['s:' + k] || null; }
      },
      set: function (k, v) {
        memoria['s:' + k] = v;
        try { window.sessionStorage.setItem(chave + ':' + k, v); } catch (e) { /* ok */ }
      },
      remover: function (k) {
        delete memoria['s:' + k];
        try { window.sessionStorage.removeItem(chave + ':' + k); } catch (e) { /* ok */ }
      }
    }
  };

  ARG.Store = Store;
})();
