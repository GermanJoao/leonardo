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
    { data: "2017-03-14 21:02", titulo: "PLACEHOLDER_página de teste 1", url: "http://pagina-um.exemplo.test/", visitas: 1 },
    { data: "2017-03-14 21:15", titulo: "PLACEHOLDER_página de teste 2", url: "http://pagina-dois.exemplo.test/busca?q=teste", visitas: 2 },
    { data: "2017-03-13 08:40", titulo: "PLACEHOLDER_página de teste 3", url: "http://pagina-tres.exemplo.test/", visitas: 1 },
    { data: "2017-03-10 23:59", titulo: "PLACEHOLDER_página de teste 4", url: "http://pagina-quatro.exemplo.invalid/artigo", visitas: 3 },
    { data: "2017-03-02 12:30", titulo: "PLACEHOLDER_página de teste 5", url: "http://pagina-cinco.exemplo.test/", visitas: 1 }
  ],
  favoritos: [
    { titulo: "PLACEHOLDER_favorito de teste", url: "http://favorito.exemplo.test/" },
    { titulo: "PLACEHOLDER_favorito em pasta", url: "http://outro.exemplo.test/", pasta: "PLACEHOLDER_Pasta de favoritos" }
  ]
});
