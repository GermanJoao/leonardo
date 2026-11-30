/*
 * explorer.js — explorador de arquivos: árvore lateral, lista em detalhes ou
 * ícones, endereço clicável, ordenação, arquivos ocultos, propriedades.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };
  var jan = null;
  var estado = null;

  function novoEstado() {
    return {
      caminho: '/', voltar: [], avancar: [], modo: ARG.Store.get('explorador_modo', U.telaEstreita() ? 'icones' : 'detalhes'),
      ordem: { campo: 'nome', asc: true }, selecionado: null, expandidas: {}
    };
  }

  function ocultos() { return !!ARG.Store.get('mostrar_ocultos', false); }

  function nomeRaiz() {
    return (ARG.dados.config.maquina || {}).nome_maquina || 'Computador';
  }

  function pastaAtual() {
    var p = ARG.VFS.encontrar(estado.caminho);
    if (!p || p.tipo !== 'pasta' || !ARG.VFS.alcancavel(p, ocultos())) p = ARG.VFS.raiz();
    estado.caminho = p.caminho;
    return p;
  }

  function ordenar(itens) {
    var o = estado.ordem;
    var f = {
      nome: function (a, b) { return ARG.VFS.comparar(a, b); },
      data: function (a, b) { return a.modificado - b.modificado; },
      tipo: function (a, b) { return a.tipoLegivel.localeCompare(b.tipoLegivel, 'pt-BR') || ARG.VFS.comparar(a, b); },
      tamanho: function (a, b) { return (a.tamanho || 0) - (b.tamanho || 0); }
    }[o.campo];
    var r = itens.slice().sort(f);
    if (!o.asc) r.reverse();
    if (o.campo !== 'nome') {
      // pastas sempre primeiro
      r.sort(function (a, b) { return (a.tipo === 'pasta' ? 0 : 1) - (b.tipo === 'pasta' ? 0 : 1); });
    }
    return r;
  }

  function navegar(caminho, semHistorico) {
    if (!semHistorico && caminho !== estado.caminho) {
      estado.voltar.push(estado.caminho);
      estado.avancar = [];
    }
    estado.caminho = caminho;
    estado.selecionado = null;
    var p = ARG.VFS.encontrar(caminho);
    if (p) {
      for (var n = p; n; n = n.pai) estado.expandidas[n.caminho] = true;
    }
    desenhar();
  }

  function abrirItem(no) {
    if (no.tipo === 'pasta') navegar(no.caminho);
    else ARG.Abrir.no(no, { daLixeira: ARG.VFS.alcancavel(no, true) === 'lixeira' });
  }

  function menuContexto(e, no) {
    e.preventDefault();
    fecharMenu();
    var menu = U.el('div', { class: 'menu-contexto', role: 'menu' }, [
      U.el('button', { type: 'button', role: 'menuitem', text: 'Abrir', onclick: function () { fecharMenu(); abrirItem(no); } }),
      U.el('button', { type: 'button', role: 'menuitem', text: 'Propriedades', onclick: function () { fecharMenu(); ARG.Dialogos.propriedades(no); } })
    ]);
    document.body.appendChild(menu);
    var x = Math.min(e.clientX, window.innerWidth - 170), y = Math.min(e.clientY, window.innerHeight - 90);
    menu.style.left = x + 'px'; menu.style.top = y + 'px';
    menu.querySelector('button').focus();
    setTimeout(function () { document.addEventListener('pointerdown', foraMenu, true); }, 0);
    menu.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); fecharMenu(); } });
  }
  function foraMenu(e) { if (!e.target.closest('.menu-contexto')) fecharMenu(); }
  function fecharMenu() {
    document.removeEventListener('pointerdown', foraMenu, true);
    document.querySelectorAll('.menu-contexto').forEach(function (m) { m.remove(); });
  }

  function selecionar(no, el) {
    estado.selecionado = no;
    jan.corpo.querySelectorAll('.item.sel').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-selected', 'false'); });
    if (el) { el.classList.add('sel'); el.setAttribute('aria-selected', 'true'); }
  }

  function ligarItem(el, no) {
    el.addEventListener('click', function () {
      selecionar(no, el);
      if (U.toqueGrosso()) abrirItem(no);
    });
    el.addEventListener('dblclick', function () { if (!U.toqueGrosso()) abrirItem(no); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); abrirItem(no); }
      else if (e.key === ' ') { e.preventDefault(); selecionar(no, el); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        var todos = Array.prototype.slice.call(jan.corpo.querySelectorAll('.lista-itens .item'));
        var i = todos.indexOf(el);
        var passo = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
        var alvo = todos[i + passo];
        if (alvo) { e.preventDefault(); alvo.focus(); alvo.click && selecionar(alvo._no, alvo); }
      } else if (e.key === 'Backspace') { e.preventDefault(); subir(); }
    });
    el.addEventListener('focus', function () { selecionar(no, el); });
    el.addEventListener('contextmenu', function (e) { selecionar(no, el); menuContexto(e, no); });
    el._no = no;
  }

  function subir() {
    var p = ARG.VFS.encontrar(estado.caminho);
    if (p && p.pai) navegar(p.pai.caminho);
  }

  function arvore() {
    var raiz = ARG.VFS.raiz();
    var lista = U.el('ul', { class: 'arvore', role: 'tree', 'aria-label': 'Pastas' });
    function ramo(pasta, nivel, destino) {
      var filhas = ARG.VFS.listar(pasta, ocultos()).filter(function (f) { return f.tipo === 'pasta'; });
      var aberta = !!estado.expandidas[pasta.caminho] || pasta === raiz;
      var li = U.el('li', { role: 'treeitem', 'aria-expanded': filhas.length ? String(aberta) : null });
      var seta = U.el('button', { class: 'arv-seta' + (filhas.length ? '' : ' vazia'), type: 'button', tabindex: '-1', 'aria-hidden': 'true' }, ARG.Icones.svg('avancar'));
      if (aberta) seta.classList.add('aberta');
      var rot = U.el('button', {
        class: 'arv-rotulo' + (pasta.caminho === estado.caminho ? ' atual' : '') + (pasta.oculto ? ' oculto' : ''),
        type: 'button', style: { paddingLeft: (6 + nivel * 14) + 'px' }
      }, [seta, pasta === raiz ? ARG.Icones.tango('computador', 16) : ARG.Icones.item(pasta, 16), U.el('span', { text: pasta === raiz ? nomeRaiz() : pasta.titulo })]);
      rot.addEventListener('click', function (e) {
        if (e.target.closest('.arv-seta') && filhas.length) {
          estado.expandidas[pasta.caminho] = !aberta;
          desenhar();
          return;
        }
        estado.expandidas[pasta.caminho] = true;
        navegar(pasta.caminho);
      });
      li.appendChild(rot);
      if (filhas.length && aberta) {
        var ul = U.el('ul', { role: 'group' });
        filhas.forEach(function (f) { ramo(f, nivel + 1, ul); });
        li.appendChild(ul);
      }
      destino.appendChild(li);
    }
    ramo(raiz, 0, lista);
    return lista;
  }

  function enderecoMigalhas(pasta) {
    var cadeia = [];
    for (var n = pasta; n; n = n.pai) cadeia.unshift(n);
    var nav = U.el('nav', { class: 'endereco', 'aria-label': 'Local' });
    cadeia.forEach(function (n, i) {
      if (i) nav.appendChild(U.el('span', { class: 'sep', 'aria-hidden': 'true', text: '›' }));
      var b = U.el('button', { type: 'button', text: n.pai ? n.titulo : nomeRaiz() });
      if (i === cadeia.length - 1) b.setAttribute('aria-current', 'location');
      b.addEventListener('click', function () { navegar(n.caminho); });
      nav.appendChild(b);
    });
    return nav;
  }

  function cabecalhoColuna(rotulo, campo, cls) {
    var o = estado.ordem;
    var b = U.el('button', { type: 'button', class: 'col ' + cls + (o.campo === campo ? ' ativa' : '') }, [
      U.el('span', { text: rotulo }),
      o.campo === campo ? U.el('span', { class: 'dir', 'aria-hidden': 'true', text: o.asc ? '▲' : '▼' }) : null
    ]);
    b.setAttribute('aria-label', 'Ordenar por ' + rotulo.toLowerCase());
    b.addEventListener('click', function () {
      if (o.campo === campo) o.asc = !o.asc; else { o.campo = campo; o.asc = true; }
      desenhar();
    });
    return b;
  }

  function listaItens(pasta) {
    var itens = ordenar(ARG.VFS.listar(pasta, ocultos()));
    var detalhes = estado.modo === 'detalhes';
    var area = U.el('div', { class: 'lista-itens ' + (detalhes ? 'modo-detalhes' : 'modo-icones'), role: 'listbox', 'aria-label': 'Itens da pasta' });

    if (detalhes) {
      area.appendChild(U.el('div', { class: 'cabecalho-lista' }, [
        cabecalhoColuna('Nome', 'nome', 'c-nome'),
        cabecalhoColuna('Data de modificação', 'data', 'c-data'),
        cabecalhoColuna('Tipo', 'tipo', 'c-tipo'),
        cabecalhoColuna('Tamanho', 'tamanho', 'c-tam')
      ]));
    }

    if (!itens.length) area.appendChild(U.el('p', { class: 'vazio', text: 'Esta pasta está vazia.' }));

    itens.forEach(function (no) {
      var el;
      var cls = 'item' + (no.oculto ? ' oculto' : '');
      if (detalhes) {
        var tam = U.el('span', { class: 'c-tam', text: ARG.VFS.tamanhoTexto(no) });
        el = U.el('div', { class: cls, role: 'option', tabindex: '0', 'aria-selected': 'false' }, [
          U.el('span', { class: 'c-nome' }, [ARG.Icones.item(no, 22), U.el('span', { class: 'nome', text: no.titulo })]),
          U.el('span', { class: 'c-data', text: U.formatarData(no.modificado) }),
          U.el('span', { class: 'c-tipo', text: no.tipoLegivel }),
          tam
        ]);
        if (no.tipo === 'arquivo' && no.tamanho == null && !no.tamanhoExibido) {
          ARG.VFS.descobrirTamanho(no).then(function () { tam.textContent = ARG.VFS.tamanhoTexto(no); });
        }
      } else {
        el = U.el('div', { class: cls, role: 'option', tabindex: '0', 'aria-selected': 'false', title: no.titulo }, [
          ARG.Icones.item(no, 48), U.el('span', { class: 'nome', text: no.titulo })
        ]);
      }
      if (estado.selecionado === no) { el.classList.add('sel'); el.setAttribute('aria-selected', 'true'); }
      ligarItem(el, no);
      area.appendChild(el);
    });
    return { el: area, total: itens.length };
  }

  function desenhar() {
    if (!jan) return;
    var pasta = pastaAtual();
    var focoAntes = document.activeElement && jan.corpo.contains(document.activeElement);

    var btVoltar = U.el('button', { class: 'bf', type: 'button', title: 'Voltar', 'aria-label': 'Voltar', disabled: !estado.voltar.length }, I('voltar'));
    var btAvancar = U.el('button', { class: 'bf', type: 'button', title: 'Avançar', 'aria-label': 'Avançar', disabled: !estado.avancar.length }, I('avancar'));
    var btAcima = U.el('button', { class: 'bf', type: 'button', title: 'Pasta acima', 'aria-label': 'Pasta acima', disabled: !pasta.pai }, I('acima'));
    btVoltar.addEventListener('click', function () {
      estado.avancar.push(estado.caminho); navegar(estado.voltar.pop(), true);
    });
    btAvancar.addEventListener('click', function () {
      estado.voltar.push(estado.caminho); navegar(estado.avancar.pop(), true);
    });
    btAcima.addEventListener('click', subir);

    var busca = U.el('input', { class: 'campo campo-busca', type: 'search', placeholder: 'Buscar', 'aria-label': 'Buscar arquivos' });
    busca.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && busca.value.trim()) ARG.Abrir.app('busca', busca.value.trim());
    });

    var btModo = U.el('button', { class: 'bf', type: 'button', title: estado.modo === 'detalhes' ? 'Exibir ícones' : 'Exibir detalhes', 'aria-label': 'Alternar exibição' },
      ARG.Icones.svg(estado.modo === 'detalhes' ? 'blocos' : 'lista'));
    btModo.addEventListener('click', function () {
      estado.modo = estado.modo === 'detalhes' ? 'icones' : 'detalhes';
      ARG.Store.set('explorador_modo', estado.modo);
      desenhar();
    });
    var btOcultos = U.el('button', { class: 'bf', type: 'button', title: 'Mostrar arquivos ocultos', 'aria-label': 'Mostrar arquivos ocultos', 'aria-pressed': String(ocultos()) }, I('olho'));
    btOcultos.addEventListener('click', function () {
      ARG.Store.set('mostrar_ocultos', !ocultos());
      desenhar();
    });
    var btProp = U.el('button', { class: 'bf', type: 'button', title: 'Propriedades', 'aria-label': 'Propriedades' }, I('info'));
    btProp.addEventListener('click', function () { ARG.Dialogos.propriedades(estado.selecionado || pasta); });

    var barra = U.el('div', { class: 'barra-ferramentas exp-barra' }, [
      U.el('div', { class: 'grupo' }, [btVoltar, btAvancar, btAcima]),
      enderecoMigalhas(pasta),
      U.el('div', { class: 'grupo' }, [busca, btModo, btOcultos, btProp])
    ]);

    var lista = listaItens(pasta);
    var status = U.el('div', { class: 'barra-status' }, [
      U.el('span', { text: lista.total + (lista.total === 1 ? ' item' : ' itens') }),
      ocultos() ? U.el('span', { text: 'Mostrando arquivos ocultos' }) : null
    ]);

    var raiz = U.el('div', { class: 'explorador' }, [
      barra,
      U.el('div', { class: 'exp-meio' }, [U.el('aside', { class: 'exp-lateral' }, arvore()), lista.el]),
      status
    ]);

    lista.el.addEventListener('click', function (e) { if (e.target === lista.el) selecionar(null); });

    U.limpar(jan.corpo).appendChild(raiz);
    jan.definirTitulo(pasta.pai ? pasta.titulo : nomeRaiz());
    jan.definirHash(pasta.pai ? ARG.Abrir.paraHash(pasta.caminho) : '');
    if (focoAntes) {
      var alvo = lista.el.querySelector('.item.sel') || lista.el.querySelector('.item');
      if (alvo) alvo.focus();
    }
  }

  function aoMudarVfs() { desenhar(); }

  ARG.apps.explorador = {
    abrir: function (caminho) {
      if (!jan) {
        estado = novoEstado();
        jan = ARG.Janelas.abrir({
          id: 'explorador', titulo: nomeRaiz(), icone: 'pasta', largura: 860, altura: 540,
          classe: 'janela-explorador',
          aoFechar: function () { jan = null; U.off('vfs', aoMudarVfs); fecharMenu(); }
        });
        if (!jan) return;
        U.on('vfs', aoMudarVfs);
        navegar(caminho || '/', true);
      } else {
        navegar(caminho || '/');
        ARG.Janelas.focar(jan);
      }
    }
  };
})();
