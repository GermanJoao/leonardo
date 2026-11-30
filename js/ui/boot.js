/*
 * boot.js — entrada: aviso de conteúdo (opcional), inicialização curta e
 * tela de bloqueio/login.
 */
(function () {
  'use strict';

  var ARG = window.ARG, U = ARG.U, I = function (n) { return ARG.Icones.svg(n); };

  function cfgEntrada() { return ARG.dados.config.entrada || {}; }

  function tela(classe, filhos) {
    var t = U.el('div', { class: 'tela-cheia ' + classe }, filhos);
    document.getElementById('app').appendChild(t);
    return t;
  }

  function aviso() {
    var texto = cfgEntrada().aviso_conteudo;
    if (!texto || ARG.Store.sessao.get('aviso_ok')) return Promise.resolve();
    return new Promise(function (ok) {
      var bt = U.el('button', { type: 'button', class: 'botao principal', text: 'Continuar' });
      var corpo = U.el('div', { class: 'aviso-texto' });
      corpo.innerHTML = ARG.MD.markdown(texto);
      var t = tela('tela-aviso', U.el('div', { class: 'aviso-caixa', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Aviso' }, [corpo, bt]));
      bt.addEventListener('click', function () { ARG.Store.sessao.set('aviso_ok', '1'); t.remove(); ok(); });
      bt.focus();
    });
  }

  function inicializacao() {
    var e = cfgEntrada();
    if (e.inicializacao === false) return Promise.resolve();
    var dur = Math.min(3, Math.max(0.5, Number(e.duracao_inicializacao_s) || 2));
    if (U.reduzirMovimento()) dur = Math.min(dur, 1);
    return new Promise(function (ok) {
      var barra = U.el('div', { class: 'boot-progresso' }, U.el('div', { class: 'boot-progresso-valor', style: { animationDuration: dur + 's' } }));
      var t = tela('tela-boot', [
        U.el('div', { class: 'boot-marca', 'aria-hidden': 'true', html: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="3" opacity=".35"/><circle cx="32" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="currentColor"/></svg>' }),
        barra,
        U.el('p', { class: 'boot-texto', text: 'Iniciando…' })
      ]);
      var feito = false;
      function fim() {
        if (feito) return; feito = true;
        document.removeEventListener('keydown', fim);
        t.remove(); ok();
      }
      t.addEventListener('click', fim);
      document.addEventListener('keydown', fim);
      setTimeout(fim, dur * 1000);
    });
  }

  function login() {
    var e = cfgEntrada();
    if (e.tela_login === false || ARG.Store.sessao.get('logado')) return Promise.resolve();
    var m = ARG.dados.config.maquina || {};
    var protegido = !!(e.senha_hash || (e.senha != null && e.senha !== ''));

    return new Promise(function (ok) {
      var hora = U.el('div', { class: 'login-hora' });
      var data = U.el('div', { class: 'login-data' });
      function relogio() {
        var d = ARG.Relogio.agora();
        hora.textContent = U.formatarHora(d);
        data.textContent = U.formatarDataLonga(d);
      }
      relogio();
      U.on('relogio', relogio);

      var erro = U.el('p', { class: 'login-erro', role: 'alert' });
      var campo = protegido ? U.el('input', { type: 'password', class: 'campo login-campo', placeholder: 'Senha', 'aria-label': 'Senha', autocomplete: 'off' }) : null;
      var entrar = U.el('button', { type: 'button', class: 'botao principal login-entrar', 'aria-label': 'Entrar' }, protegido ? I('avancar') : 'Entrar');
      var dica = null;
      if (protegido && e.dica) {
        var textoDica = U.el('p', { class: 'login-dica-texto', hidden: true, text: e.dica });
        var btDica = U.el('button', { type: 'button', class: 'link', text: 'Dica de senha' });
        btDica.addEventListener('click', function () { textoDica.hidden = !textoDica.hidden; });
        dica = U.el('div', { class: 'login-dica' }, [btDica, textoDica]);
      }

      var t = tela('tela-login', [
        U.el('div', { class: 'login-relogio' }, [hora, data]),
        U.el('form', { class: 'login-cartao', autocomplete: 'off' }, [
          U.el('div', { class: 'login-avatar' }, m.avatar ? U.el('img', { src: U.urlArquivo('conteudo/' + m.avatar), alt: '' }) : I('usuario')),
          U.el('div', { class: 'login-nome', text: m.nome_exibicao || m.usuario || 'Usuário' }),
          U.el('div', { class: 'login-linha' }, [campo, entrar]),
          erro,
          dica
        ])
      ]);

      function tentar(ev) {
        if (ev) ev.preventDefault();
        if (protegido && !ARG.Cripto.conferir(campo.value, { senha_hash: e.senha_hash, senha: e.senha })) {
          erro.textContent = e.mensagem_erro || 'Senha incorreta.';
          campo.value = '';
          campo.focus();
          t.querySelector('.login-cartao').classList.remove('tremer');
          void t.offsetWidth;
          if (!U.reduzirMovimento()) t.querySelector('.login-cartao').classList.add('tremer');
          return;
        }
        ARG.Store.sessao.set('logado', '1');
        U.off('relogio', relogio);
        t.remove();
        ok();
      }
      t.querySelector('form').addEventListener('submit', tentar);
      entrar.addEventListener('click', tentar);
      setTimeout(function () { (campo || entrar).focus(); }, 0);
    });
  }

  ARG.Boot = {
    iniciar: function () {
      return aviso().then(function () {
        return ARG.Store.sessao.get('logado') ? null : inicializacao();
      }).then(login);
    },
    login: login
  };
})();
