/*
 * events.js — perturbações: pequenos eventos escritos pelo autor em
 * conteudo/perturbacoes.js. Só funciona com config.perturbacoes.ativas = true.
 * O motor não traz nenhum evento pronto.
 *
 * Gatilhos: ao_entrar, apos_tempo, apos_abrir, visita_numero, hora_ficticia
 * Efeitos:  aviso_sistema, mostrar_arquivo, esconder_arquivo, alterar_data,
 *           mover_para_lixeira, renomear, tocar_som, abrir_arquivo
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  var Store = null;

  function idDe(caminho) {
    var no = ARG.VFS.encontrarPorId(caminho) || ARG.VFS.encontrar(caminho);
    return no ? no.id : null;
  }

  function mutar(m) {
    var lista = Store.get('mutacoes', []);
    lista.push(m);
    Store.set('mutacoes', lista);
    ARG.VFS.construir();
    U.emitir('vfs');
  }

  var EFEITOS = {
    aviso_sistema: function (ef) { return ARG.Dialogos.aviso(ef.texto || '', ef.titulo || 'Sistema', ef.icone || 'info'); },
    mostrar_arquivo: function (ef) { var id = idDe(ef.caminho); if (id) mutar({ tipo: 'mostrar', id: id }); },
    esconder_arquivo: function (ef) { var id = idDe(ef.caminho); if (id) mutar({ tipo: 'esconder', id: id }); },
    alterar_data: function (ef) { var id = idDe(ef.caminho); if (id && U.lerData(ef.data)) mutar({ tipo: 'alterar_data', id: id, data: ef.data }); },
    mover_para_lixeira: function (ef) { var id = idDe(ef.caminho); if (id) mutar({ tipo: 'lixeira', id: id }); },
    renomear: function (ef) {
      var id = idDe(ef.caminho);
      if (id && ef.novo_nome && ef.novo_nome.indexOf('/') === -1) mutar({ tipo: 'renomear', id: id, nome: ef.novo_nome });
    },
    tocar_som: function (ef) { ARG.Sons.tocar(ef.arquivo, ef.volume); },
    abrir_arquivo: function (ef) { ARG.Abrir.caminho(ef.caminho); }
  };

  function executar(ev) {
    var umaVez = ev.uma_vez !== false;
    if (umaVez) {
      if (Store.tem('perturbacoes_feitas', ev.id)) return;
      Store.adicionar('perturbacoes_feitas', ev.id);
    }
    var ef = ev.efeito || {};
    var fn = EFEITOS[ef.tipo];
    if (!fn) { console.warn('[autor] perturbação "' + ev.id + '": efeito desconhecido "' + ef.tipo + '".'); return; }
    try { fn(ef); } catch (e) { console.error(e); }
  }

  function depois(ev, s) {
    setTimeout(function () { executar(ev); }, Math.max(0, Number(s) || 0) * 1000);
  }

  var Perturbacoes = {
    iniciar: function () {
      Store = ARG.Store;
      var cfg = ARG.dados.config.perturbacoes || {};
      if (!cfg.ativas) return;
      var lista = ARG.dados.perturbacoes || [];

      lista.forEach(function (ev, i) {
        if (!ev.id) ev.id = 'evento-' + (i + 1);
        if (ev.uma_vez !== false && Store.tem('perturbacoes_feitas', ev.id)) return;
        if (ev.liberacao && !ARG.Liberacao.ok(ev.liberacao)) return;
        var g = ev.gatilho || {};

        if (g.tipo === 'ao_entrar') depois(ev, g.atraso_s);
        else if (g.tipo === 'apos_tempo') depois(ev, g.segundos || g.atraso_s);
        else if (g.tipo === 'visita_numero') {
          if (Store.get('visitas', 1) === Number(g.numero)) depois(ev, g.atraso_s);
        } else if (g.tipo === 'apos_abrir') {
          var alvo = /^email:/i.test(g.caminho || '') ? String(g.caminho).toLowerCase() : U.chaveCaminho(idDe(g.caminho) || g.caminho || '');
          var feito = false;
          U.on('aberto', function (no) {
            if (feito) return;
            var k = no.email ? no.id : U.chaveCaminho(no.id);
            if (k === alvo) { feito = ev.uma_vez !== false; depois(ev, g.atraso_s); }
          });
        } else if (g.tipo === 'hora_ficticia') {
          var m = /^(\d{1,2}):(\d{2})$/.exec(g.hora || '');
          if (!m) return;
          var minutoAlvo = +m[1] * 60 + +m[2];
          var disparado = false;
          var checar = function (d) {
            if (disparado) return;
            if (d.getHours() * 60 + d.getMinutes() === minutoAlvo) { disparado = true; executar(ev); }
          };
          U.on('relogio', checar);
        } else {
          console.warn('[autor] perturbação "' + ev.id + '": gatilho desconhecido "' + g.tipo + '".');
        }
      });
    }
  };

  ARG.Perturbacoes = Perturbacoes;
})();
