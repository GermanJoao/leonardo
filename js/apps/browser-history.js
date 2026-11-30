/*
 * browser-history.js — navegador sem conexão: mostra histórico e favoritos.
 * As URLs são só texto. Nada navega para fora do site.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };
  var jan = null, aba = 'historico', filtro = '', pagina = null;

  function historico() {
    return (ARG.dados.navegador.historico || []).map(function (h) {
      return { data: U.lerData(h.data || ''), titulo: h.titulo || h.url || '', url: h.url || '', visitas: h.visitas || 1, liberacao: h.liberacao };
    }).filter(function (h) { return ARG.Liberacao.ok(h.liberacao); })
      .sort(function (a, b) { return (b.data || 0) - (a.data || 0); });
  }

  function favoritos() {
    return (ARG.dados.navegador.favoritos || []).filter(function (f) { return ARG.Liberacao.ok(f.liberacao); });
  }

  function casa(h) {
    if (!filtro) return true;
    var f = U.normalizar(filtro);
    return U.normalizar(h.titulo).indexOf(f) !== -1 || U.normalizar(h.url).indexOf(f) !== -1;
  }

  function linha(h, mostrarHora) {
    var b = U.el('button', { type: 'button', class: 'nav-linha' }, [
      mostrarHora && h.data ? U.el('span', { class: 'nl-hora', text: U.formatarHora(h.data) }) : null,
      U.el('span', { class: 'nl-titulo', text: h.titulo }),
      U.el('span', { class: 'nl-url', text: h.url })
    ]);
    b.addEventListener('click', function () { pagina = h; desenhar(); });
    return b;
  }

  function conteudoLista() {
    var area = U.el('div', { class: 'nav-lista' });
    if (aba === 'historico') {
      var grupos = [], atual = null;
      historico().filter(casa).forEach(function (h) {
        var dia = h.data ? U.formatarDataLonga(h.data) : 'Sem data';
        if (!atual || atual.dia !== dia) { atual = { dia: dia, itens: [] }; grupos.push(atual); }
        atual.itens.push(h);
      });
      if (!grupos.length) area.appendChild(U.el('p', { class: 'vazio', text: 'Nenhum item no histórico.' }));
      grupos.forEach(function (g) {
        area.appendChild(U.el('h3', { class: 'nav-dia', text: g.dia }));
        g.itens.forEach(function (h) { area.appendChild(linha(h, true)); });
      });
    } else {
      var porPasta = {};
      favoritos().filter(casa).forEach(function (f) {
        var p = f.pasta || 'Favoritos';
        (porPasta[p] = porPasta[p] || []).push(f);
      });
      var nomes = Object.keys(porPasta);
      if (!nomes.length) area.appendChild(U.el('p', { class: 'vazio', text: 'Nenhum favorito.' }));
      nomes.forEach(function (p) {
        area.appendChild(U.el('h3', { class: 'nav-dia', text: p }));
        porPasta[p].forEach(function (f) { area.appendChild(linha({ titulo: f.titulo, url: f.url }, false)); });
      });
    }
    return area;
  }

  function paginaSemConexao() {
    return U.el('div', { class: 'nav-offline' }, [
      I('navegador', 64),
      U.el('h2', { text: 'Sem conexão.' }),
      U.el('p', { text: 'Não foi possível acessar ' + (pagina.url || 'a página') + '.' }),
      U.el('button', { type: 'button', class: 'botao', text: 'Voltar', onclick: function () { pagina = null; desenhar(); } })
    ]);
  }

  function desenhar() {
    if (!jan) return;
    var endereco = U.el('input', {
      class: 'campo nav-endereco', type: 'text', 'aria-label': 'Endereço',
      value: pagina ? pagina.url : (aba === 'historico' ? 'interno:historico' : 'interno:favoritos')
    });
    endereco.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { pagina = { url: endereco.value, titulo: endereco.value }; desenhar(); }
    });
    var btVoltar = U.el('button', { type: 'button', class: 'bf', 'aria-label': 'Voltar', disabled: !pagina }, I('voltar'));
    btVoltar.addEventListener('click', function () { pagina = null; desenhar(); });
    var btAtualizar = U.el('button', { type: 'button', class: 'bf', 'aria-label': 'Atualizar' }, I('atualizar'));
    btAtualizar.addEventListener('click', function () { if (pagina) desenhar(); });

    var abaH = U.el('button', { type: 'button', class: 'nav-aba' + (aba === 'historico' && !pagina ? ' atual' : '') }, [I('recentes', 16), U.el('span', { text: 'Histórico' })]);
    var abaF = U.el('button', { type: 'button', class: 'nav-aba' + (aba === 'favoritos' && !pagina ? ' atual' : '') }, [I('estrela', 16), U.el('span', { text: 'Favoritos' })]);
    abaH.addEventListener('click', function () { aba = 'historico'; pagina = null; desenhar(); });
    abaF.addEventListener('click', function () { aba = 'favoritos'; pagina = null; desenhar(); });

    var busca = U.el('input', { class: 'campo', type: 'search', placeholder: 'Pesquisar no ' + (aba === 'historico' ? 'histórico' : 'favoritos'), value: filtro, 'aria-label': 'Pesquisar' });
    busca.addEventListener('input', function () {
      filtro = busca.value;
      var nova = conteudoLista();
      var velha = jan.corpo.querySelector('.nav-lista');
      if (velha) velha.replaceWith(nova);
    });

    var raiz = U.el('div', { class: 'navegador' }, [
      U.el('div', { class: 'nav-abas' }, [abaH, abaF]),
      U.el('div', { class: 'barra-ferramentas nav-barra' }, [U.el('div', { class: 'grupo' }, [btVoltar, btAtualizar]), endereco]),
      pagina ? paginaSemConexao() : U.el('div', { class: 'nav-pagina' }, [U.el('div', { class: 'nav-busca' }, busca), conteudoLista()])
    ]);
    U.limpar(jan.corpo).appendChild(raiz);
  }

  ARG.apps.navegador = {
    abrir: function () {
      if (jan) { ARG.Janelas.focar(jan); return; }
      aba = 'historico'; filtro = ''; pagina = null;
      jan = ARG.Janelas.abrir({
        id: 'navegador', titulo: 'Navegador', icone: 'navegador', largura: 820, altura: 540, classe: 'janela-navegador', hash: 'navegador',
        aoFechar: function () { jan = null; }
      });
      if (jan) desenhar();
    }
  };
})();
