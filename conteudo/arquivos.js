/*
 * ============================================================
 *  ARQUIVOS DO COMPUTADOR
 * ============================================================
 *  Esta é a "árvore" de pastas e arquivos que o visitante vê.
 *
 *  COMO FUNCIONA
 *  - Nome terminando em "/" é PASTA:      "Documentos/": { ... }
 *  - Qualquer outro nome é ARQUIVO:       "foto.jpg": { }
 *  - O arquivo real (imagem, vídeo, pdf…) fica em conteudo/arquivos/
 *    no MESMO caminho. Ex.: o item "Imagens/" > "foto.jpg" é o arquivo
 *    conteudo/arquivos/Imagens/foto.jpg
 *  - Textos (.txt, .md) podem ser escritos aqui mesmo, entre crases ` `.
 *    (Assim funcionam até abrindo o index.html direto, sem servidor.)
 *
 *  CAMPOS OPCIONAIS DE UM ARQUIVO (todos podem ficar de fora)
 *    texto:        `texto do arquivo`          (só .txt, .md, .csv)
 *    data:         "2011-06-02 09:14"          (criado e modificado)
 *    criado / modificado / acessado: "AAAA-MM-DD hh:mm"
 *    titulo:       "Nome exibido diferente do nome do arquivo"
 *    descricao:    "Aparece em Propriedades e na busca"
 *    tags:         ["a", "b"]
 *    autor:        "…"
 *    tamanho:      "1,4 MB"                    (tamanho de mentira)
 *    ordem:        1                           (força a posição na pasta)
 *    oculto:       true                        (só aparece com "mostrar ocultos")
 *    lixeira:      true                        (vai para a Lixeira; dá para restaurar)
 *    bloqueio:     { senha: "abc", dica: "…" } (ou senha_hash: "…")
 *    liberacao:    { apos_abrir: ["/caminho"], apos_tempo_s: 60, apos_visitas: 2, em: "2026-12-24 00:00" }
 *    paginas:      ["p1.jpg", "p2.jpg"]        (várias imagens = um documento)
 *    alt:          "descrição curta da imagem"
 *    transcricao:  `texto transcrito`          (imagem, vídeo, áudio)
 *    poster:       "capa.jpg"                  (imagem de capa do vídeo)
 *    legendas:     [{ idioma: "pt-BR", arquivo: "video.vtt" }]
 *    url:          "https://…/video.mp4"       (arquivo hospedado fora)
 *    arquivo:      "outra/pasta/arquivo.jpg"   (se o arquivo real estiver em outro lugar)
 *
 *  Pastas aceitam os mesmos campos dentro de "_info": { oculto: true }
 *
 *  Datas: também valem no começo do nome: "2012-03-04_relato.txt"
 *  Guia completo: docs/CONTEUDO.md
 * ============================================================
 *
 */
ARQUIVOS({

  "Documentos/": {

    // ------------------------------------------------------------
    //  LOTE 01 — disquete anônimo (polo nipônico, 1997)
    // ------------------------------------------------------------
    "Disquete 1997/": {
      _info: { data: "2012-08-14 21:40" },

      // os cinco textos que vieram no disquete (convertidos para PDF pelo investigador)
      "Vigília n°11 - 27_10_1997.pdf":   { data: "2012-08-14 21:52", ordem: 1, tamanho: "24 KB" },
      "Vigília n°12 - 03_11_1997.pdf":   { data: "2012-08-14 21:54", ordem: 2, tamanho: "42 KB" },
      "Atualizações - 03_11_1997.pdf":   { data: "2012-08-14 21:55", ordem: 3, tamanho: "46 KB" },
      "Vigília n°13 - 04_11_1997.pdf":   { data: "2012-08-14 21:57", ordem: 4, tamanho: "41 KB" },
      "Atualizações - 05_11_1997.pdf":   { data: "2012-08-14 21:58", ordem: 5, tamanho: "26 KB" },

      // não veio no disquete: chegou anexada ao e-mail "faltou-uma" (emails.js)
      "Vigília n°14 - 12_11_1997.pdf": {
        data: "2016-02-09 03:20",
        ordem: 6,
        tamanho: "25 KB",
        liberacao: {
          apos_abrir: [
            "/Documentos/Disquete 1997/Vigília n°13 - 04_11_1997.pdf",
            "/Documentos/Disquete 1997/2012-08-20_cruzamento 1997.txt"
          ]
        }
      },

      "2012-08-14_disquete.txt": {
        modificado: "2012-08-14 23:31",
        ordem: 7,
        texto: `14/08/2012

Disquete no banco do carro. Envelope pardo, sem nada escrito.
O carro estava trancado. Sem sinal de arrombamento.

Cinco arquivos de texto, formato antigo. Abri no computador de casa,
não no da delegacia. Passei para PDF, imprimi, guardei o original.

Datas internas: 27/10/1997 a 05/11/1997.
Numeração de "vigílias". Fala em 21 "sujeitos".
Único nome: Davi. Sem sobrenome.

Quem deixou sabia qual é o meu carro, sabia que eu ia ler
e tinha como abrir sem quebrar nada.

Não registrei. Não vou registrar.`
      },

      "2012-08-20_cruzamento 1997.txt": {
        modificado: "2012-08-20 02:12",
        ordem: 8,
        texto: `20/08/2012

O texto da vigília 12 fala em "sítio aqui do lado", um grupo de 5,
"só 2 vivos".

Procurei no arquivo morto (papel, não está no sistema).

Ocorrência de 04/11/1997. Área rural, sítio [[nome do sítio]].
Três corpos, idades entre 17 e 22. Estavam acampando.
Ferimentos compatíveis com instrumento cortante pesado.
Dois integrantes do grupo nunca foram localizados.

Inquérito arquivado em 1999. Autoria desconhecida.

Delegado responsável: [[nome do delegado]].
Continua na ativa.

Não vou perguntar a ele.

Se os textos forem verdadeiros, os dois que nunca apareceram
são os sujeitos 20 e 21.

Nenhum registro de óbito de mulher idosa na região naquele mês.
Ou ninguém registrou, ou não sobrou o que registrar.`
      }
    },

    // ------------------------------------------------------------
    //  VIDA NORMAL — coisas de um cara comum (sem nada do caso)
    // ------------------------------------------------------------
    "Pessoal/": {

      "contas março 2017.csv": {
        modificado: "2017-03-11 20:47",
        texto: `Conta;Vencimento;Valor;Pago
Aluguel;05/03/2017;1.150,00;sim
Luz;10/03/2017;187,42;sim
Água;12/03/2017;64,10;não
Internet;15/03/2017;99,90;não
Cartão;20/03/2017;1.342,77;não
IPVA (2ª parcela);20/03/2017;318,50;não
Financiamento carro (32/48);25/03/2017;612,00;não
Academia;28/03/2017;89,90;não`
      },

      "contas fevereiro 2017.csv": {
        modificado: "2017-02-26 21:05",
        texto: `Conta;Vencimento;Valor;Pago
Aluguel;05/02/2017;1.150,00;sim
Luz;10/02/2017;203,15;sim
Água;12/02/2017;58,80;sim
Internet;15/02/2017;99,90;sim
Cartão;20/02/2017;987,40;sim
IPVA (1ª parcela);20/02/2017;318,50;sim
Financiamento carro (31/48);25/02/2017;612,00;sim
Academia;28/02/2017;89,90;não`
      },

      "lista mercado.txt": {
        modificado: "2017-03-12 09:31",
        texto: `- carvão
- costela (pedir pro açougueiro cortar)
- linguiça
- cerveja 2 cx
- pão de alho
- farofa pronta
- café
- papel higiênico
- detergente
- remédio pressão (farmácia, levar receita)`
      },

      "CNH renovação.txt": {
        modificado: "2017-03-10 19:44",
        texto: `vence em abril

levar:
- RG
- CNH antiga
- comprovante de residência (conta de luz serve)
- foto? ver se ainda precisa
- exame de vista + psicotécnico, marcar antes

taxa: pagar no banco antes de ir
NÃO deixar pra última semana igual da outra vez`
      },

      // arquivo oculto (aparece com "mostrar arquivos ocultos")
      "senhas.txt": {
        oculto: true,
        modificado: "2016-09-03 14:20",
        texto: `wifi casa: casa2016  (trocar, todo vizinho já sabe)
e-mail: a de sempre
roteador admin: admin / admin  (mudar ISSO)
academia app: mesma do e-mail
banco: NÃO ANOTA AQUI, ANIMAL`
      },

      // na Lixeira
      "lista mercado (velha).txt": {
        lixeira: true,
        modificado: "2017-02-18 10:02",
        data_exclusao: "2017-03-12 09:30",
        texto: `- carvão
- picanha (se tiver em promoção)
- cerveja
- gelo
- pilha AA (controle)`
      }
    },

    "Trabalho/": {

      "escala março 2017.csv": {
        modificado: "2017-02-27 18:10",
        texto: `Data;Turno;Obs
04/03/2017;24h;
08/03/2017;24h;
12/03/2017;24h;troquei com o Souza
16/03/2017;24h;
20/03/2017;24h;
24/03/2017;24h;
28/03/2017;24h;folga compensação? confirmar com a chefia`
      },

      "modelo relatório de serviço.txt": {
        modificado: "2015-06-02 08:15",
        texto: `RELATÓRIO DE SERVIÇO

Data: ___/___/______        Plantão: ______________
Equipe: _________________________________________
Viatura: ______________     Km inicial: _________  Km final: _________

OCORRÊNCIAS ATENDIDAS
1. Horário: ______  Natureza: ________________________________
   Local: ________________________________________________
   Providências: __________________________________________

2. Horário: ______  Natureza: ________________________________
   Local: ________________________________________________
   Providências: __________________________________________

OBSERVAÇÕES
_______________________________________________________________
_______________________________________________________________

Assinatura: ______________________`
      },

      "férias.txt": {
        modificado: "2017-01-09 22:37",
        texto: `pedir férias pra julho
(ver se o Souza não pediu antes, ano passado deu briga)

ideia: praia uma semana, resto em casa sem fazer NADA`
      }
    }
  },

  // Fotos: coloque os arquivos em conteudo/arquivos/Imagens/ e escreva os nomes aqui
  "Imagens/": {},

  "Downloads/": {}
});
