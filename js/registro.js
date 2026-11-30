/*
 * registro.js — carregado ANTES dos arquivos da pasta conteudo/.
 *
 * Define as funções CONFIG(), ARQUIVOS(), EMAILS(), NAVEGADOR() e
 * PERTURBACOES(), que os arquivos de conteúdo chamam para entregar
 * seus dados ao motor. Também captura erros de digitação nesses
 * arquivos para mostrá-los ao autor em vez de deixar a tela vazia.
 */
(function () {
  'use strict';

  var ARG = (window.ARG = {
    dados: {
      config: {},
      arquivos: {},
      emails: [],
      navegador: { historico: [], favoritos: [] },
      perturbacoes: []
    },
    errosCarga: [],
    apps: {},
    ui: {}
  });

  // Erros de sintaxe nos arquivos de conteúdo (vírgula esquecida, aspas abertas…)
  window.addEventListener('error', function (e) {
    var arquivo = (e.filename || '').split('/').slice(-2).join('/');
    ARG.errosCarga.push({
      arquivo: arquivo || '(desconhecido)',
      linha: e.lineno || 0,
      mensagem: e.message || String(e.error || 'erro')
    });
  });

  // Junta pastas de chamadas diferentes (permite dividir o conteúdo em vários arquivos .js)
  function mesclar(destino, origem) {
    Object.keys(origem).forEach(function (chave) {
      var v = origem[chave];
      if (chave.slice(-1) === '/' && destino[chave] && typeof destino[chave] === 'object' &&
          v && typeof v === 'object') {
        mesclar(destino[chave], v);
      } else {
        destino[chave] = v;
      }
    });
    return destino;
  }

  window.CONFIG = function (obj) {
    ARG.dados.config = obj || {};
  };
  window.ARQUIVOS = function (obj) {
    mesclar(ARG.dados.arquivos, obj || {});
  };
  window.EMAILS = function (lista) {
    ARG.dados.emails = ARG.dados.emails.concat(lista || []);
  };
  window.NAVEGADOR = function (obj) {
    obj = obj || {};
    var n = ARG.dados.navegador;
    n.historico = n.historico.concat(obj.historico || []);
    n.favoritos = n.favoritos.concat(obj.favoritos || []);
  };
  window.PERTURBACOES = function (lista) {
    ARG.dados.perturbacoes = ARG.dados.perturbacoes.concat(lista || []);
  };
})();
