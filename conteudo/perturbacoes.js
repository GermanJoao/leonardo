/*
 * ============================================================
 *  PERTURBAÇÕES (opcional — desligado por padrão)
 * ============================================================
 *  Pequenos eventos que acontecem enquanto o visitante usa o computador.
 *  Só funcionam com  perturbacoes: { ativas: true }  em config.js.
 *  Cada evento acontece no máximo UMA vez por visitante (uma_vez: true).
 *
 *  GATILHOS (quando acontece)
 *    { tipo: "ao_entrar", atraso_s: 10 }
 *    { tipo: "apos_tempo", segundos: 300 }                 (desde a entrada)
 *    { tipo: "apos_abrir", caminho: "/Pasta/a.txt", atraso_s: 30 }
 *    { tipo: "visita_numero", numero: 3, atraso_s: 5 }
 *    { tipo: "hora_ficticia", hora: "23:00" }              (relógio da barra de cima)
 *
 *  EFEITOS (o que acontece)
 *    { tipo: "aviso_sistema", titulo: "Sistema", texto: "…" }
 *    { tipo: "mostrar_arquivo", caminho: "/…" }   (faz aparecer, mesmo oculto ou não liberado)
 *    { tipo: "esconder_arquivo", caminho: "/…" }
 *    { tipo: "alterar_data", caminho: "/…", data: "2017-03-14 23:00" }
 *    { tipo: "mover_para_lixeira", caminho: "/…" }
 *    { tipo: "renomear", caminho: "/…", novo_nome: "novo.txt" }
 *    { tipo: "tocar_som", arquivo: "assets/som.mp3", volume: 0.2 }
 *    { tipo: "abrir_arquivo", caminho: "/…" }
 *
 *  Os caminhos são sempre os ORIGINAIS (como escritos em arquivos.js).
 * ============================================================
 */
PERTURBACOES([
  // (nenhum evento ainda)
]);
