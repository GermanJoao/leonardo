/*
 * ============================================================
 *  NAVEGADOR: histórico e favoritos
 * ============================================================
 *  Os endereços são só texto: clicar mostra "Sem conexão." e
 *  nunca leva o visitante para um site de verdade.
 *
 *  historico: { data: "AAAA-MM-DD hh:mm", titulo: "…", url: "…", visitas: 1 }
 *  favoritos: { titulo: "…", url: "…", pasta: "Nome da pasta (opcional)" }
 *  (ambos aceitam liberacao: { … } igual aos arquivos)
 * ============================================================
 */
NAVEGADOR({
  historico: [
    { data: "2017-03-14 22:20", titulo: "Previsão do tempo - próximos 15 dias", url: "http://tempo.comp/previsao/15-dias", visitas: 3 },
    { data: "2017-03-14 21:58", titulo: "Tabela do campeonato - 4ª rodada", url: "http://esporte.comp/campeonato/tabela", visitas: 5 },
    { data: "2017-03-13 23:40", titulo: "Costela no bafo: quanto tempo de forno?", url: "http://receitas.comp/costela-no-bafo", visitas: 1 },
    { data: "2017-03-12 10:15", titulo: "Segunda via - conta de água", url: "http://saneamento.comp/segunda-via", visitas: 1 },
    { data: "2017-03-10 19:30", titulo: "Renovação da CNH: documentos necessários", url: "http://transito.comp/cnh/renovacao", visitas: 2 },
    { data: "2017-03-08 08:05", titulo: "Área do cliente - Provedor", url: "http://provedor.comp/cliente/faturas", visitas: 4 },
    { data: "2017-03-05 15:12", titulo: "Melhores momentos da rodada", url: "http://video.comp/watch?v=r0d4d4", visitas: 1 },
    { data: "2017-02-21 23:31", titulo: "teste de velocidade da internet", url: "http://velocidade.comp/", visitas: 6 }
  ],
  favoritos: [
    { titulo: "Banco", url: "http://banco.comp/" },
    { titulo: "Previsão do tempo", url: "http://tempo.comp/" },
    { titulo: "Área do cliente - Provedor", url: "http://provedor.comp/cliente" },
    { titulo: "Tabela do campeonato", url: "http://esporte.comp/campeonato/tabela", pasta: "Futebol" }
  ]
});
