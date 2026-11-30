/*
 * mail.js — cliente de e-mail somente leitura: Entrada, Enviados, Rascunhos, Lixo.
 * Os botões de ação respondem "Sem conexão com o servidor."
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n, px) { return ARG.Icones.acao(n, px); };
  var PASTAS = [
    { id: 'entrada', nome: 'Caixa de entrada' },
    { id: 'enviados', nome: 'Enviados' },
    { id: 'rascunhos', nome: 'Rascunhos' },
    { id: 'lixo', nome: 'Lixo eletrônico' }
  ];
  var jan = null, pasta = 'entrada', aberto = null;

  function semConexao() {
    ARG.Dialogos.aviso('Sem conexão com o servidor.', 'E-mail', 'aviso');
  }

  function lido(e) {
    return e.lido || ARG.Store.tem('abertos', e.chave);
  }

  function visiveis(p) {
    return ARG.VFS.emails().filter(function (e) {
      return e.pasta === p && ARG.VFS.emailVisivel(e);
    }).sort(function (a, b) { return b.data - a.data; });
  }

  function nomeCurto(end) {
    var m = /^\s*"?([^"<]+?)"?\s*</.exec(end || '');
    return m ? m[1] : (end || '').replace(/[<>]/g, '');
  }

  function abrirEmail(e) {
    if (e.bloqueio && !ARG.Store.tem('senhas_ok', e.chave)) {
      return ARG.Dialogos.senha('Mensagem protegida', e.assunto, e.bloqueio.dica,
        function (s) { return ARG.Cripto.conferir(s, e.bloqueio); }).then(function (ok) {
        if (!ok) return;
        ARG.Store.adicionar('senhas_ok', e.chave);
        abrirEmail(e);
      });
    }
    aberto = e;
    ARG.Abrir.registrarEmail(e);
    desenhar();
    var leitura = jan && jan.corpo.querySelector('.mail-leitura');
    if (leitura) leitura.focus();
  }

  function leitura() {
    var e = aberto;
    if (!e) return U.el('div', { class: 'mail-leitura vazio-centro' }, U.el('p', { text: 'Nenhuma mensagem selecionada.' }));
    var corpo = U.el('div', { class: 'mail-corpo md' });
    corpo.innerHTML = ARG.MD.markdown(e.corpo);
    ARG.MD.ativarTarjas(corpo);

    var anexos = null;
    var lista = e.anexos.map(function (c) { return ARG.VFS.encontrarPorId(c) || ARG.VFS.encontrar(c); })
      .filter(function (n) { return n && ARG.VFS.liberado(n); });
    if (lista.length) {
      anexos = U.el('div', { class: 'mail-anexos' }, [U.el('div', { class: 'rotulo' }, [I('clipe', 16), U.el('span', { text: lista.length + (lista.length === 1 ? ' anexo' : ' anexos') })])]);
      lista.forEach(function (n) {
        var b = U.el('button', { type: 'button', class: 'anexo' }, [ARG.Icones.item(n, 22), U.el('span', { text: n.titulo })]);
        b.addEventListener('click', function () { ARG.Abrir.no(n, { daLixeira: true }); });
        anexos.appendChild(b);
      });
    }

    var voltar = U.el('button', { type: 'button', class: 'bf mail-voltar', 'aria-label': 'Voltar para a lista' }, I('voltar'));
    voltar.addEventListener('click', function () { aberto = null; desenhar(); });

    var campos = U.el('dl', { class: 'mail-campos' }, [
      U.el('dt', { text: 'De' }), U.el('dd', { text: e.de || '—' }),
      U.el('dt', { text: 'Para' }), U.el('dd', { text: e.para || '—' }),
      e.cc ? U.el('dt', { text: 'Cc' }) : null, e.cc ? U.el('dd', { text: e.cc }) : null,
      U.el('dt', { text: 'Data' }), U.el('dd', { text: U.formatarData(e.data) })
    ]);

    return U.el('div', { class: 'mail-leitura', tabindex: '-1' }, [
      U.el('div', { class: 'mail-cab' }, [voltar, U.el('h2', { text: e.assunto })]),
      e.pasta === 'rascunhos' ? U.el('p', { class: 'mail-rascunho', text: 'Rascunho — esta mensagem não foi enviada.' }) : null,
      campos, anexos, corpo
    ]);
  }

  function desenhar() {
    if (!jan) return;
    var lateral = U.el('nav', { class: 'mail-pastas', 'aria-label': 'Pastas de e-mail' });
    PASTAS.forEach(function (p) {
      var msgs = visiveis(p.id);
      var naoLidas = msgs.filter(function (m) { return !lido(m); }).length;
      var b = U.el('button', { type: 'button', class: 'mail-pasta' + (p.id === pasta ? ' atual' : '') }, [
        U.el('span', { text: p.nome }),
        naoLidas ? U.el('span', { class: 'contador', text: String(naoLidas) }) : null
      ]);
      if (p.id === pasta) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { pasta = p.id; aberto = null; desenhar(); });
      lateral.appendChild(b);
    });

    var lista = U.el('div', { class: 'mail-lista', role: 'list' });
    var msgs = visiveis(pasta);
    if (!msgs.length) lista.appendChild(U.el('p', { class: 'vazio', text: 'Nenhuma mensagem.' }));
    msgs.forEach(function (m) {
      var quem = pasta === 'enviados' || pasta === 'rascunhos' ? 'Para: ' + nomeCurto(m.para) : nomeCurto(m.de);
      var b = U.el('button', { type: 'button', role: 'listitem', class: 'mail-item' + (lido(m) ? '' : ' nao-lido') + (aberto === m ? ' atual' : '') }, [
        U.el('span', { class: 'mi-quem', text: quem }),
        U.el('span', { class: 'mi-data', text: U.formatarData(m.data, false) }),
        U.el('span', { class: 'mi-assunto' }, [m.bloqueio ? I('cadeado', 16) : null, m.anexos.length ? I('clipe', 16) : null, U.el('span', { text: m.assunto })])
      ]);
      b.addEventListener('click', function () { abrirEmail(m); });
      lista.appendChild(b);
    });

    var barra = U.el('div', { class: 'barra-ferramentas' }, [
      U.el('div', { class: 'grupo' }, [
        U.el('button', { type: 'button', class: 'bf bf-texto', onclick: semConexao }, [I('escrever'), U.el('span', { text: 'Nova' })]),
        U.el('button', { type: 'button', class: 'bf bf-texto', onclick: semConexao, disabled: !aberto }, [I('responder'), U.el('span', { text: 'Responder' })]),
        U.el('button', { type: 'button', class: 'bf', title: 'Atualizar', 'aria-label': 'Atualizar', onclick: semConexao }, I('atualizar'))
      ])
    ]);

    var conta = (ARG.dados.config.email || {}).conta || '';
    var raiz = U.el('div', { class: 'mail' + (aberto ? ' com-leitura' : '') }, [
      barra,
      U.el('div', { class: 'mail-meio' }, [
        U.el('div', { class: 'mail-coluna-pastas' }, [conta ? U.el('div', { class: 'mail-conta', text: conta }) : null, lateral]),
        lista,
        leitura()
      ])
    ]);
    U.limpar(jan.corpo).appendChild(raiz);
  }

  function aoMudar() { desenhar(); }

  ARG.apps.email = {
    abrir: function () {
      if (jan) { ARG.Janelas.focar(jan); return; }
      pasta = 'entrada'; aberto = null;
      jan = ARG.Janelas.abrir({
        id: 'email', titulo: 'E-mail', icone: 'email', largura: 940, altura: 560, classe: 'janela-email', hash: 'email',
        aoFechar: function () { jan = null; U.off('vfs', aoMudar); }
      });
      if (!jan) return;
      U.on('vfs', aoMudar);
      desenhar();
    },
    abrirMensagem: function (e) {
      ARG.apps.email.abrir();
      if (!jan) return;
      pasta = e.pasta;
      abrirEmail(e);
    }
  };
})();
