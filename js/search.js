/*
 * search.js — busca sem diferenciar acentos nem maiúsculas em nome, título,
 * descrição, marcas e conteúdo dos textos. Respeita ocultos, lixeira,
 * liberação e bloqueio (arquivo bloqueado nunca mostra trecho).
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };

  /** Normaliza mantendo o mapa de posições para recortar o trecho original. */
  function normalizarComMapa(t) {
    var out = '', mapa = [];
    for (var i = 0; i < t.length; i++) {
      var n = t[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      for (var j = 0; j < n.length; j++) { out += n[j]; mapa.push(i); }
    }
    return { texto: out, mapa: mapa };
  }

  function trecho(textoOriginal, termo) {
    var nm = normalizarComMapa(textoOriginal);
    var pos = nm.texto.indexOf(termo);
    if (pos === -1) return null;
    var ini = nm.mapa[pos], fim = nm.mapa[pos + termo.length - 1] + 1;
    var a = Math.max(0, ini - 60), b = Math.min(textoOriginal.length, fim + 60);
    var limpar = function (s) { return s.replace(/\[\[\[?[\s\S]*?\]\]\]?/g, '███').replace(/\s+/g, ' '); };
    return {
      antes: (a > 0 ? '…' : '') + limpar(textoOriginal.slice(a, ini)),
      achado: textoOriginal.slice(ini, fim),
      depois: limpar(textoOriginal.slice(fim, b)) + (b < textoOriginal.length ? '…' : '')
    };
  }

  function semTarjas(t) {
    // o texto sob tarja definitiva [[...]] nunca é pesquisável
    return t.replace(/\[\[(?!\[)[\s\S]*?\]\]/g, ' ');
  }

  function contem(t, termo) { return U.normalizar(t).indexOf(termo) !== -1; }

  var Busca = {
    /** Com servidor, carrega em segundo plano os textos que estão em arquivos separados. */
    preCarregar: function () {
      if (U.abertoComoArquivo) return;
      ARG.VFS.todos().forEach(function (n) {
        if (n.tipo === 'arquivo' && n.texto == null && !n.externo && (n.visualizador === 'texto' || n.visualizador === 'tabela')) {
          ARG.VFS.lerTexto(n).catch(function () { /* ignora */ });
        }
      });
    },

    buscar: function (consulta) {
      var termo = U.normalizar(consulta);
      if (!termo) return [];
      var ocultos = !!ARG.Store.get('mostrar_ocultos', false);
      var VFS = ARG.VFS;
      var res = [];

      VFS.todos().forEach(function (n) {
        if (n.forcarOculto || !VFS.liberado(n)) return;
        var alc = VFS.alcancavel(n, ocultos);
        if (!alc) return;
        if (n.oculto && !n.forcarVisivel && !ocultos) return;
        var naLixeira = VFS.naLixeira(n) || alc === 'lixeira';

        var noNome = contem(n.titulo, termo) || contem(n.nome, termo) || contem(n.descricao, termo) ||
          n.tags.some(function (t) { return contem(t, termo); });
        var tr = null;
        if (!n.bloqueio && n.tipo === 'arquivo') {
          var t = VFS.textoEmCache(n);
          if (t != null) tr = trecho(semTarjas(t), termo);
          if (!tr && n.transcricao) tr = trecho(semTarjas(n.transcricao), termo);
        }
        if (!noNome && !tr) return;
        if (!tr && n.descricao && contem(n.descricao, termo)) tr = trecho(n.descricao, termo);
        res.push({ tipo: 'arquivo', no: n, trecho: tr, naLixeira: naLixeira, peso: noNome ? 0 : 1 });
      });

      VFS.emails().forEach(function (e) {
        if (!VFS.emailVisivel(e)) return;
        var cab = [e.assunto, e.de, e.para, e.cc].join(' ');
        var noCab = contem(cab, termo);
        var tr = e.bloqueio ? null : trecho(semTarjas(e.corpo), termo);
        if (!noCab && !tr) return;
        res.push({ tipo: 'email', email: e, trecho: tr, peso: noCab ? 0 : 1 });
      });

      return res.sort(function (a, b) { return a.peso - b.peso; });
    }
  };
  ARG.Busca = Busca;

  // ---------- Aplicativo "Buscar" ----------
  var jan = null, campo = null, resultados = null;

  function desenharResultados() {
    U.limpar(resultados);
    var q = campo.value.trim();
    if (!q) return;
    var lista = Busca.buscar(q);
    resultados.appendChild(U.el('p', { class: 'busca-total', 'aria-live': 'polite', text: lista.length ? lista.length + ' resultado(s)' : 'Nenhum resultado para "' + q + '".' }));
    lista.forEach(function (r) {
      var icone, titulo, local;
      if (r.tipo === 'arquivo') {
        icone = ARG.Icones.item(r.no, 32);
        titulo = r.no.titulo;
        local = r.naLixeira ? 'Na Lixeira' : (r.no.pai ? r.no.pai.caminho : '/');
      } else {
        icone = ARG.Icones.tango('email', 32, 'ico-item');
        titulo = r.email.assunto;
        local = 'E-mail · ' + U.formatarData(r.email.data, false);
      }
      var tr = null;
      if (r.trecho) {
        tr = U.el('span', { class: 'br-trecho' }, [r.trecho.antes, U.el('mark', { text: r.trecho.achado }), r.trecho.depois]);
      }
      var b = U.el('button', { type: 'button', class: 'busca-res' }, [
        icone,
        U.el('span', { class: 'br-texto' }, [
          U.el('span', { class: 'br-titulo', text: titulo }),
          U.el('span', { class: 'br-local' + (r.naLixeira ? ' lixo' : ''), text: local }),
          tr
        ])
      ]);
      b.addEventListener('click', function () {
        if (r.tipo === 'arquivo') ARG.Abrir.no(r.no, { daLixeira: r.naLixeira });
        else ARG.apps.email.abrirMensagem(r.email);
      });
      resultados.appendChild(b);
    });
  }

  ARG.apps.busca = {
    abrir: function (termo) {
      if (!jan) {
        campo = U.el('input', { class: 'campo', type: 'search', placeholder: 'Buscar arquivos e mensagens', 'aria-label': 'Buscar' });
        resultados = U.el('div', { class: 'busca-resultados' });
        var t;
        campo.addEventListener('input', function () { clearTimeout(t); t = setTimeout(desenharResultados, 180); });
        campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') desenharResultados(); });
        jan = ARG.Janelas.abrir({
          id: 'busca', titulo: 'Buscar', icone: 'busca', largura: 620, altura: 520, classe: 'janela-busca', hash: 'busca',
          conteudo: U.el('div', { class: 'busca' }, [U.el('div', { class: 'busca-topo' }, [I('busca'), campo]), resultados]),
          aoFechar: function () { jan = null; U.off('vfs', redesenhar); }
        });
        if (!jan) return;
        U.on('vfs', redesenhar);
      } else {
        ARG.Janelas.focar(jan);
      }
      if (termo != null) campo.value = termo;
      desenharResultados();
      setTimeout(function () { campo.focus(); campo.select(); }, 0);
    }
  };
  function redesenhar() { if (jan && campo.value.trim()) desenharResultados(); }
})();
