/* dialogs.js — caixas de diálogo do sistema (aviso, senha, propriedades). */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U;
  var abertos = 0;

  function montar(titulo, corpo, botoes, opcoes) {
    opcoes = opcoes || {};
    return new Promise(function (resolver) {
      var anterior = document.activeElement;
      var camada = U.el('div', { class: 'dialogo-camada' });
      var caixa = U.el('div', {
        class: 'dialogo' + (opcoes.classe ? ' ' + opcoes.classe : ''),
        role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo || 'Aviso'
      });
      var barra = U.el('div', { class: 'dialogo-titulo' }, [
        opcoes.icone ? ARG.Icones.tango(opcoes.icone === 'info' ? 'informacao' : opcoes.icone, 16) : null,
        U.el('span', { text: titulo || '' })
      ]);
      var area = U.el('div', { class: 'dialogo-corpo' }, corpo);
      var rodape = U.el('div', { class: 'dialogo-botoes' });

      function fechar(valor) {
        document.removeEventListener('keydown', tecla, true);
        camada.remove();
        abertos--;
        if (anterior && anterior.focus) try { anterior.focus(); } catch (e) { /* ok */ }
        resolver(valor);
      }
      function tecla(e) {
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); fechar(opcoes.valorEsc); }
        if (e.key === 'Tab') {
          var f = caixa.querySelectorAll('button, input, [tabindex="0"]');
          if (!f.length) return;
          var primeiro = f[0], ultimo = f[f.length - 1];
          if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
          else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
        }
      }

      botoes.forEach(function (b) {
        var bt = U.el('button', { class: 'botao' + (b.principal ? ' principal' : ''), type: 'button', text: b.rotulo });
        bt.addEventListener('click', function () {
          var v = typeof b.valor === 'function' ? b.valor() : b.valor;
          if (v === undefined && b.manter) return;
          fechar(v);
        });
        rodape.appendChild(bt);
      });

      caixa.appendChild(barra);
      caixa.appendChild(area);
      caixa.appendChild(rodape);
      camada.appendChild(caixa);
      (document.getElementById('area-trabalho') || document.body).appendChild(camada);
      abertos++;
      document.addEventListener('keydown', tecla, true);
      if (opcoes.aoMontar) opcoes.aoMontar({ caixa: caixa, fechar: fechar });
      var foco = caixa.querySelector('input') || rodape.querySelector('.principal') || rodape.querySelector('button');
      if (foco) setTimeout(function () { foco.focus(); }, 0);
    });
  }

  var Dialogos = {
    abertos: function () { return abertos > 0; },

    aviso: function (texto, titulo, icone) {
      return montar(titulo || 'Sistema', U.el('p', { text: texto }), [{ rotulo: 'OK', valor: true, principal: true }],
        { icone: icone || 'info', valorEsc: true });
    },

    confirmar: function (texto, titulo) {
      return montar(titulo || 'Confirmar', U.el('p', { text: texto }), [
        { rotulo: 'Cancelar', valor: false },
        { rotulo: 'OK', valor: true, principal: true }
      ], { icone: 'info', valorEsc: false });
    },

    /** Pede senha. validar(senha) -> true/false; repete até acertar ou cancelar. */
    senha: function (titulo, nomeItem, dica, validar, mensagemErro) {
      var campo = U.el('input', { type: 'password', class: 'campo', autocomplete: 'off', 'aria-label': 'Senha' });
      var erro = U.el('p', { class: 'dialogo-erro', role: 'alert' });
      var corpo = [
        U.el('p', { text: '"' + nomeItem + '" está protegido por senha.' }),
        campo,
        dica ? U.el('p', { class: 'dialogo-dica', text: 'Dica: ' + dica }) : null,
        erro
      ];
      function tentar() {
        if (validar(campo.value)) return true;
        erro.textContent = mensagemErro || 'Senha incorreta.';
        campo.select();
        return undefined;
      }
      return montar(titulo || 'Arquivo protegido', corpo, [
        { rotulo: 'Cancelar', valor: false },
        { rotulo: 'Abrir', valor: tentar, principal: true, manter: true }
      ], {
        icone: 'cadeado', valorEsc: false,
        aoMontar: function (d) {
          campo.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); if (tentar()) d.fechar(true); }
          });
        }
      });
    },

    propriedades: function (no) {
      var VFS = ARG.VFS;
      var linhas = [
        ['Nome', no.titulo],
        ['Tipo', no.tipoLegivel],
        ['Local', no.pai ? (no.pai.caminho === '/' ? (ARG.dados.config.maquina || {}).nome_maquina || '/' : no.pai.caminho) : '—']
      ];
      if (no.tipo === 'arquivo') linhas.push(['Tamanho', VFS.tamanhoTexto(no)]);
      else linhas.push(['Contém', VFS.listar(no, false).length + ' item(ns)']);
      linhas.push(['Criado em', U.formatarData(no.criado)]);
      linhas.push(['Modificado em', U.formatarData(no.modificado)]);
      linhas.push(['Acessado em', U.formatarData(no.acessado)]);
      if (no.autor) linhas.push(['Autor', no.autor]);
      if (no.descricao) linhas.push(['Descrição', no.descricao]);
      var cfgEx = ARG.dados.config.explorador || {};
      if (cfgEx.tags_visiveis && no.tags.length) linhas.push(['Marcas', no.tags.join(', ')]);
      var atributos = [];
      if (no.oculto) atributos.push('Oculto');
      if (no.bloqueio) atributos.push('Protegido por senha');
      if (atributos.length) linhas.push(['Atributos', atributos.join(', ')]);

      var tabela = U.el('dl', { class: 'propriedades' });
      linhas.forEach(function (l) {
        tabela.appendChild(U.el('dt', { text: l[0] }));
        tabela.appendChild(U.el('dd', { text: l[1] }));
      });
      var cab = U.el('div', { class: 'prop-cabecalho' }, [ARG.Icones.item(no, 32), U.el('strong', { text: no.titulo })]);
      return montar('Propriedades', [cab, tabela], [{ rotulo: 'Fechar', valor: true, principal: true }],
        { icone: 'info', valorEsc: true, classe: 'dialogo-prop' });
    },

    /** Lista simples de avisos do modo autor. */
    avisosAutor: function (erros, avisos) {
      var corpo = U.el('div', { class: 'avisos-autor' });
      corpo.appendChild(U.el('p', { class: 'dialogo-dica', text: 'Visível só com "modo_autor: true" em conteudo/config.js. Desligue antes de publicar.' }));
      if (!erros.length && !avisos.length) corpo.appendChild(U.el('p', { text: 'Nenhum problema encontrado.' }));
      erros.forEach(function (t) { corpo.appendChild(U.el('p', { class: 'av-erro', text: '✖ ' + t })); });
      avisos.forEach(function (t) { corpo.appendChild(U.el('p', { class: 'av-aviso', text: '• ' + t })); });
      return montar('Verificação do conteúdo', corpo, [{ rotulo: 'Fechar', valor: true, principal: true }],
        { icone: 'aviso', valorEsc: true, classe: 'dialogo-largo' });
    }
  };

  ARG.Dialogos = Dialogos;
})();
