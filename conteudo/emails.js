/*
 * ============================================================
 *  E-MAILS
 * ============================================================
 *  Um bloco { } por mensagem, separados por vírgula.
 *
 *    id:      "nome-unico"   (opcional; usado em apos_abrir: ["email:nome-unico"])
 *    de / para / cc: "Nome <endereco@mail.comp>"
 *    data:    "2014-05-09 23:12"
 *    assunto: "…"
 *    pasta:   "entrada" | "enviados" | "rascunhos" | "lixo"
 *    lido:    true | false   (false = aparece em negrito até ser aberto)
 *    anexos:  ["/Documentos/arquivo.pdf"]   (caminhos de arquivos do computador)
 *    corpo:   `texto da mensagem` (aceita **negrito**, listas e tarjas [[ ]])
 *    liberacao / bloqueio: iguais aos dos arquivos
 *
 *  Use o domínio @mail.comp (fictício; nunca endereços reais).
 * ============================================================
 */
EMAILS([
  // LOTE 01 — chega depois que o visitante lê a vigília 13 e o cruzamento
  {
    id: "faltou-uma",
    de: "naoresponda@mail.comp",
    para: "leonardo.amaral@mail.comp",
    data: "2016-02-09 03:13",
    assunto: "",
    pasta: "entrada",
    lido: false,
    anexos: ["/Documentos/Disquete 1997/Vigília n°14 - 12_11_1997.pdf"],
    liberacao: {
      apos_abrir: [
        "/Documentos/Disquete 1997/Vigília n°13 - 04_11_1997.pdf",
        "/Documentos/Disquete 1997/2012-08-20_cruzamento 1997.txt"
      ]
    },
    corpo: `Faltou uma.`
  },
  // ---------------- vida normal ----------------
  {
    id: "pelada-quinta",
    de: "Beto <beto.quinta@mail.comp>",
    para: "Pelada de Quinta <pelada.quinta@mail.comp>",
    data: "2017-03-13 18:02",
    assunto: "Quinta tem jogo",
    pasta: "entrada",
    lido: false,
    corpo: `Fala, galera.

Quinta 20h na quadra de sempre. Confirma até quarta senão não fecha dois times.

Quem não pagou fevereiro acerta comigo no dia, sem desculpa dessa vez.

Abraço,
Beto`
  },
  {
    id: "fatura-internet",
    de: "Provedor <atendimento.provedor@mail.comp>",
    para: "Leonardo Amaral <leonardo.amaral@mail.comp>",
    data: "2017-03-08 07:30",
    assunto: "Sua fatura de março está disponível",
    pasta: "entrada",
    corpo: `Olá, Leonardo,

Sua fatura referente a março/2017 já está disponível na área do cliente.

Valor: R$ 99,90
Vencimento: 15/03/2017

Esta é uma mensagem automática, por favor não responda.`
  },
  {
    id: "reclamacao-internet",
    de: "Leonardo Amaral <leonardo.amaral@mail.comp>",
    para: "Provedor <suporte.provedor@mail.comp>",
    data: "2017-02-21 23:48",
    assunto: "Internet caindo toda noite",
    pasta: "enviados",
    corpo: `Boa noite.

Já é a terceira vez que eu escrevo. A internet cai todo dia depois das 23h e só volta de manhã.
O técnico veio, trocou o cabo e falou que estava tudo certo. Não está.

Pago em dia. Quero uma solução ou o desconto proporcional.

Protocolo anterior: 2017020933187

Leonardo Amaral`
  },
  {
    id: "rascunho-pelada",
    de: "Leonardo Amaral <leonardo.amaral@mail.comp>",
    para: "Beto <beto.quinta@mail.comp>",
    data: "2017-03-14 22:30",
    assunto: "Re: Quinta tem jogo",
    pasta: "rascunhos",
    corpo: `Beto, quinta não vai dar, tô de plantão. Fevereiro eu te pago`
  },
  {
    id: "promocao-academia",
    de: "Academia <academia@mail.comp>",
    para: "leonardo.amaral@mail.comp",
    data: "2017-03-01 09:00",
    assunto: "Sentimos sua falta!",
    pasta: "lixo",
    corpo: `Leonardo, faz tempo que você não aparece por aqui!

Volte a treinar em março e ganhe uma avaliação física grátis.`
  }
]);
