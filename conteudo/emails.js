/*
 * ============================================================
 *  E-MAILS
 * ============================================================
 *  Um bloco { } por mensagem, separados por vírgula.
 *
 *    id:      "nome-unico"   (opcional; usado em apos_abrir: ["email:nome-unico"])
 *    de / para / cc: "Nome <endereco@exemplo.test>"
 *    data:    "2014-05-09 23:12"
 *    assunto: "…"
 *    pasta:   "entrada" | "enviados" | "rascunhos" | "lixo"
 *    lido:    true | false   (false = aparece em negrito até ser aberto)
 *    anexos:  ["/Documentos/arquivo.pdf"]   (caminhos de arquivos do computador)
 *    corpo:   `texto da mensagem` (aceita **negrito**, listas e tarjas [[ ]])
 *    liberacao / bloqueio: iguais aos dos arquivos
 *
 *  Use domínios .test ou .invalid (nunca endereços reais).
 * ============================================================
 */
EMAILS([
  {
    id: "placeholder-entrada",
    de: "Remetente de Teste <remetente@exemplo.test>",
    para: "Usuário <usuario@exemplo.test>",
    data: "2014-05-09 23:12",
    assunto: "PLACEHOLDER_mensagem de teste",
    pasta: "entrada",
    lido: false,
    anexos: ["/Imagens/PLACEHOLDER_imagem.png"],
    corpo: `Conteúdo de teste da mensagem.

Segundo parágrafo de teste.`
  },
  {
    id: "placeholder-rascunho",
    de: "Usuário <usuario@exemplo.test>",
    para: "Destinatário de Teste <destino@exemplo.invalid>",
    data: "2016-12-01 02:40",
    assunto: "PLACEHOLDER_rascunho de teste",
    pasta: "rascunhos",
    corpo: `Conteúdo de teste do rascunho que nunca foi enviado.`
  }
]);
