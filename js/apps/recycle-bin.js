/* recycle-bin.js — Lixeira: abrir e restaurar. Não há "esvaziar". */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };
  var jan = null, sel = null;

  function desenhar() {
    if (!jan) return;
    var itens = ARG.VFS.itensNaLixeira().sort(function (a, b) { return b.dataExclusao - a.dataExclusao; });
    if (itens.indexOf(sel) === -1) sel = null;

    var btAbrir = U.el('button', { type: 'button', class: 'bf bf-texto', disabled: !sel }, [I('abrir'), U.el('span', { text: 'Abrir' })]);
    var btRest = U.el('button', { type: 'button', class: 'bf bf-texto', disabled: !sel }, [I('restaurar'), U.el('span', { text: 'Restaurar' })]);
    var btEsv = U.el('button', { type: 'button', class: 'bf bf-texto' }, [I('lixeira'), U.el('span', { text: 'Esvaziar Lixeira' })]);
    btAbrir.addEventListener('click', function () { if (sel) ARG.Abrir.no(sel, { daLixeira: true }); });
    btRest.addEventListener('click', function () {
      if (!sel) return;
      var item = sel; sel = null;
      ARG.VFS.restaurar(item);
    });
    btEsv.addEventListener('click', function () {
      ARG.Dialogos.aviso('Não foi possível concluir a operação.', 'Lixeira', 'aviso');
    });

    var lista = U.el('div', { class: 'lista-itens modo-detalhes lixeira-lista', role: 'listbox', 'aria-label': 'Itens na Lixeira' });
    lista.appendChild(U.el('div', { class: 'cabecalho-lista' }, [
      U.el('span', { class: 'col c-nome', text: 'Nome' }),
      U.el('span', { class: 'col c-orig', text: 'Local original' }),
      U.el('span', { class: 'col c-data', text: 'Data de exclusão' }),
      U.el('span', { class: 'col c-tam', text: 'Tamanho' })
    ]));
    if (!itens.length) lista.appendChild(U.el('p', { class: 'vazio', text: 'A Lixeira está vazia.' }));
    itens.forEach(function (no) {
      var orig = no.pai && no.pai.pai ? no.pai.caminho : ((ARG.dados.config.maquina || {}).nome_maquina || '/');
      var el = U.el('div', { class: 'item' + (sel === no ? ' sel' : ''), role: 'option', tabindex: '0', 'aria-selected': String(sel === no) }, [
        U.el('span', { class: 'c-nome' }, [ARG.Icones.item(no, 22), U.el('span', { class: 'nome', text: no.titulo })]),
        U.el('span', { class: 'c-orig', text: orig }),
        U.el('span', { class: 'c-data', text: U.formatarData(no.dataExclusao) }),
        U.el('span', { class: 'c-tam', text: ARG.VFS.tamanhoTexto(no) })
      ]);
      el.addEventListener('click', function () {
        sel = no;
        if (U.toqueGrosso()) { desenhar(); return; }
        lista.querySelectorAll('.item').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-selected', 'false'); });
        el.classList.add('sel'); el.setAttribute('aria-selected', 'true');
        btAbrir.disabled = btRest.disabled = false;
      });
      el.addEventListener('dblclick', function () { ARG.Abrir.no(no, { daLixeira: true }); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') ARG.Abrir.no(no, { daLixeira: true }); });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); ARG.Dialogos.propriedades(no); });
      lista.appendChild(el);
    });

    var raiz = U.el('div', { class: 'lixeira' }, [
      U.el('div', { class: 'barra-ferramentas' }, [U.el('div', { class: 'grupo' }, [btAbrir, btRest, btEsv])]),
      lista,
      U.el('div', { class: 'barra-status' }, U.el('span', { text: itens.length + (itens.length === 1 ? ' item' : ' itens') }))
    ]);
    U.limpar(jan.corpo).appendChild(raiz);
  }

  function aoMudar() { desenhar(); }

  ARG.apps.lixeira = {
    abrir: function () {
      if (jan) { ARG.Janelas.focar(jan); return; }
      sel = null;
      jan = ARG.Janelas.abrir({
        id: 'lixeira', titulo: 'Lixeira', icone: 'lixeira', largura: 780, altura: 440, classe: 'janela-lixeira', hash: 'lixeira',
        aoFechar: function () { jan = null; U.off('vfs', aoMudar); }
      });
      if (!jan) return;
      U.on('vfs', aoMudar);
      desenhar();
    }
  };
})();
