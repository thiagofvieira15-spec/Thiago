'use strict';

// Fotografia do cenário macro usada nas recomendações.
// Atualize estes valores periodicamente (ou edite pela aba "Cenário" do site).
const CENARIO_PADRAO = {
  dataReferencia: '2026-12-08',

  // Brasil
  selic: 13.75,              // % a.a., meta atual
  tendenciaSelic: 'estavel', // 'corte' | 'estavel' | 'alta'
  selicFocusFimAno: 13.75,   // mediana Focus para o fim do ano
  ipca12m: 4.63,             // % acumulado em 12 meses
  ipcaFocusAno: 5.18,        // mediana Focus para o ano corrente
  tetoMetaIpca: 4.5,         // teto da meta de inflação
  taxaIpcaLongo: 7.24,       // juro real aproximado do Tesouro IPCA+ longo (% a.a.)
  pibFocusAno: 1.7,          // %
  dolar: 5.67,               // R$ (usado só se a PTAX do dia falhar)
  dolarFocusFimAno: 5.6,     // R$
  riscoEleitoral: true,      // risco político e fiscal elevado (pós-eleição)

  // Global
  fedFunds: 4.0,             // teto da banda, %
  tendenciaFed: 'alta',      // 'corte' | 'estavel' | 'alta'
  inflacaoEUA: 2.56,         // inflação (núcleo) em 12 meses, %
  riscoGeopolitico: true,

  resumo: [
    'Selic mantida em 13,75%. O Focus agora espera 13,75% no fim de 2026 (em outubro esperava 13,25%): o mercado deixou de contar com cortes neste ano.',
    'IPCA de 4,63% em 12 meses, acima do teto da meta (4,5%); o Focus projeta 5,18% para 2026 e PIB de 1,7%.',
    'Tesouro IPCA+ longo pagando cerca de 7,2% acima da inflação, perto do maior nível em muitos anos. Bom momento para os aportes no IPCA+; os títulos já comprados seguem abaixo do preço por causa da alta dos juros.',
    'Bolsa ainda abaixo do nível pré-eleição: BOVA11 em ~R$ 166 (era R$ 203 em 23/10). PETR4 caiu de ~R$ 58 para ~R$ 42 desde então.',
    'Dólar em ~R$ 5,67 (era R$ 5,04 antes da eleição), o que valoriza o VT em reais.',
    'Bitcoin em ~US$ 47 mil, queda de cerca de 40% desde o fim de outubro. Cripto segue volátil: mantenha o peso pequeno.',
    'EUA: Fed com juros de 3,75%–4,00% e viés de alta.',
  ],

  fontes: [
    ['Dados automáticos do site: Banco Central (Selic, IPCA, PTAX, Focus), Tesouro Direto, B3 e Fundamentus', 'https://www.bcb.gov.br/'],
  ],
};
