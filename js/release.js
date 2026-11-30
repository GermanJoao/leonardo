/*
 * release.js — decide se um arquivo (ou e-mail) já "existe" para o visitante.
 *
 *   liberacao: {
 *     em: "2026-12-24 00:00",      data REAL (só vale com config.liberacao.usar_data_real = true)
 *     apos_abrir: ["/caminho/a.txt", "email:id-do-email"], o visitante precisa ter aberto todos estes
 *     apos_tempo_s: 120,             segundos desde a primeira visita
 *     apos_visitas: 2                número de visitas ao site
 *   }
 * Todas as condições presentes precisam ser verdadeiras.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;

  var Liberacao = {
    /** true se as condições do objeto "liberacao" estão satisfeitas. */
    ok: function (lib) {
      if (!lib) return true;
      var Store = ARG.Store;
      var cfg = (ARG.dados.config.liberacao || {});
      if (lib.em && cfg.usar_data_real) {
        var d = U.lerData(lib.em);
        if (d && Date.now() < d.getTime()) return false;
      }
      if (lib.apos_abrir) {
        var lista = Array.isArray(lib.apos_abrir) ? lib.apos_abrir : [lib.apos_abrir];
        for (var i = 0; i < lista.length; i++) {
          if (/^email:/i.test(lista[i])) {
            if (!Store.tem('abertos', String(lista[i]).toLowerCase())) return false;
            continue;
          }
          var alvo = ARG.VFS.encontrarPorId(lista[i]) || ARG.VFS.encontrar(lista[i]);
          var id = alvo ? alvo.id : lista[i];
          if (!Store.tem('abertos', U.chaveCaminho(id))) return false;
        }
      }
      if (lib.apos_tempo_s) {
        var primeira = Store.get('primeira_visita', Date.now());
        if ((Date.now() - primeira) / 1000 < Number(lib.apos_tempo_s)) return false;
      }
      if (lib.apos_visitas) {
        if (Store.get('visitas', 1) < Number(lib.apos_visitas)) return false;
      }
      return true;
    }
  };

  ARG.Liberacao = Liberacao;
})();
