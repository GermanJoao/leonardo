/* icons.js — ícones SVG próprios (nenhum ícone de sistema ou marca real). */
(function () {
  'use strict';

  var ARG = window.ARG;

  var G = {
    pasta: '<path d="M3 7.5A2 2 0 0 1 5 5.5h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    documento: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15h6M9 18h4"/>',
    imagem: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    audio: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    tabela: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>',
    pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 16h6M9 13h6"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7.5l9 6 9-6"/>',
    navegador: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    lixeira: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
    grade: '<path d="M5 5h2v2H5zM11 5h2v2h-2zM17 5h2v2h-2zM5 11h2v2H5zM11 11h2v2h-2zM17 11h2v2h-2zM5 17h2v2H5zM11 17h2v2h-2zM17 17h2v2h-2z"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r=".9"/>',
    sinal: '<path d="M4 20v-3M9 20v-6M14 20v-9M19 20V5"/>',
    bateria: '<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M21.5 10.5v3"/><path d="M5 9.5h9v5H5z" class="preenche"/>',
    som: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    mudo: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
    voltar: '<path d="M15 5l-7 7 7 7"/>',
    avancar: '<path d="M9 5l7 7-7 7"/>',
    acima: '<path d="M12 19V6M6 11l6-6 6 6"/>',
    fechar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    minimizar: '<path d="M6 17h12"/>',
    maximizar: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    desligar: '<path d="M12 3v8M6.3 6.6a8 8 0 1 0 11.4 0"/>',
    recentes: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
    nota: '<path d="M5 3h14v12l-6 6H5z"/><path d="M13 21v-6h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.2"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.5M3.5 12h.5M3.5 18h.5"/>',
    blocos: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    telacheia: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    zoommais: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M8 11h6M11 8v6"/>',
    zoommenos: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M8 11h6"/>',
    ajustar: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    restaurar: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v5h5"/>',
    baixar: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    transcricao: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    estrela: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    atualizar: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
    responder: '<path d="M10 8L4 13l6 5"/><path d="M4 13h10a6 6 0 0 1 6 6"/>',
    escrever: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    clipe: '<path d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>',
    aviso: '<path d="M12 3l10 17H2z"/><path d="M12 10v4M12 17v.2"/>',
    computador: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'
  };

  /*
   * Ícones do Tango Icon Theme (domínio público), em assets/icones/tango/.
   * nome usado no site -> nome do arquivo Tango.
   * Para trocar um ícone: coloque o PNG (16, 22, 32) e o SVG com o mesmo
   * nome nas pastas de assets/icones/tango/ e ajuste esta lista.
   */
  var TANGO = {
    // lugares e apps
    pasta: 'folder', 'pasta-aberta': 'folder-open', computador: 'computer', disco: 'drive-harddisk',
    casa: 'user-home', 'area-de-trabalho': 'user-desktop', explorador: 'system-file-manager',
    email: 'internet-mail', navegador: 'internet-web-browser', lixeira: 'user-trash',
    'lixeira-cheia': 'user-trash-full', busca: 'system-search', recentes: 'document-open',
    nota: 'accessories-text-editor', terminal: 'utilities-terminal', usuario: 'system-users',
    desligar: 'system-shutdown', sair: 'system-log-out',
    // tipos de arquivo
    documento: 'text-x-generic', texto: 'text-x-generic', md: 'x-office-document', pdf: 'x-office-document',
    imagem: 'image-x-generic', video: 'video-x-generic', audio: 'audio-x-generic',
    tabela: 'x-office-spreadsheet', pacote: 'package-x-generic', desconhecido: 'text-x-generic-template',
    html: 'text-html', apresentacao: 'x-office-presentation', script: 'text-x-script',
    // ações
    voltar: 'go-previous', avancar: 'go-next', acima: 'go-up', telacheia: 'view-fullscreen',
    atualizar: 'view-refresh', responder: 'mail-reply-sender', escrever: 'mail-message-new',
    restaurar: 'edit-undo', baixar: 'document-save', info: 'document-properties', abrir: 'document-open',
    clipe: 'mail-attachment', transcricao: 'text-x-generic', estrela: 'emblem-favorite',
    // estados
    aviso: 'dialog-warning', informacao: 'dialog-information', erro: 'dialog-error',
    cadeado: 'emblem-readonly', wifi: 'network-wireless', bateria: 'battery',
    som: 'audio-volume-high', mudo: 'audio-volume-muted', rede: 'network-idle'
  };
  var BASE = 'assets/icones/tango/';

  /** Ícone do tipo de arquivo, pela extensão/visualizador. */
  function nomeDoArquivo(no) {
    var e = no.ext;
    if (no.visualizador === 'texto') return e === 'md' ? 'md' : (e === 'json' || e === 'log' ? 'script' : 'texto');
    if (no.visualizador !== 'nenhum') return no.visualizador;
    if (/^(zip|rar|7z|tar|gz)$/.test(e)) return 'pacote';
    if (/^(docx?|odt|rtf)$/.test(e)) return 'md';
    if (/^(xlsx?|ods)$/.test(e)) return 'tabela';
    if (/^(pptx?|odp)$/.test(e)) return 'apresentacao';
    if (/^(html?|htm)$/.test(e)) return 'html';
    if (/^(sh|bat|exe|py|js)$/.test(e)) return 'script';
    return 'desconhecido';
  }

  var Icones = {
    nomes: Object.keys(G),
    temTango: function (nome) { return !!TANGO[nome]; },

    /** Glifo de traço simples, herda a cor do texto. */
    svg: function (nome, cls) {
      var s = document.createElement('span');
      s.className = 'ico' + (cls ? ' ' + cls : '');
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
        'stroke-linecap="round" stroke-linejoin="round">' + (G[nome] || G.documento) + '</svg>';
      return s;
    },

    /** Ícone Tango no tamanho pedido (PNG nítido até 32 px, SVG acima). */
    tango: function (nome, px, cls) {
      px = px || 22;
      var arq = TANGO[nome];
      if (!arq) return Icones.svg(nome, cls);
      var pasta = px <= 16 ? '16/' : px <= 22 ? '22/' : px <= 32 ? '32/' : 'svg/';
      var s = document.createElement('span');
      s.className = 'ico-t' + (cls ? ' ' + cls : '');
      s.setAttribute('aria-hidden', 'true');
      s.style.width = s.style.height = px + 'px';
      var img = document.createElement('img');
      img.src = BASE + pasta + arq + (pasta === 'svg/' ? '.svg' : '.png');
      img.alt = '';
      img.width = img.height = px;
      img.draggable = false;
      s.appendChild(img);
      return s;
    },

    /** Ícone de botão de ferramenta: Tango quando existir, senão glifo de traço. */
    acao: function (nome, px) {
      return TANGO[nome] ? Icones.tango(nome, px || 22) : Icones.svg(nome);
    },

    /** Ícone de aplicativo/atalho (dock, área de trabalho, menu). */
    ladrilho: function (nome, px) {
      return Icones.tango(TANGO[nome] ? nome : 'documento', typeof px === 'number' ? px : 48, 'ladrilho');
    },

    /** Ícone de pasta ou arquivo para o explorador. */
    item: function (no, px) {
      px = px || 22;
      var s = Icones.tango(no.tipo === 'pasta' ? 'pasta' : nomeDoArquivo(no), px, 'ico-item');
      if (no.bloqueio) {
        var selo = Icones.tango('cadeado', px >= 32 ? 22 : 16, 'selo-cadeado');
        selo.style.width = selo.style.height = Math.max(10, Math.round(px * 0.5)) + 'px';
        s.appendChild(selo);
      }
      return s;
    }
  };

  ARG.Icones = Icones;
})();
