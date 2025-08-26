// /api/calcular.js - VERSÃO 2.0 (Calcula em Lote)

export default function handler(request, response) {
  // Agora esperamos receber "quantidades" como uma lista (array)
  const { largura_cm, altura_cm, quantidades } = request.body;

  // Validação
  if (!largura_cm || !altura_cm || !quantidades || !Array.isArray(quantidades) || quantidades.length === 0) {
    return response.status(400).json({ erro: "Parâmetros faltando ou inválidos. A API precisa de largura_cm, altura_cm e um array de quantidades." });
  }

  // ===== LÓGICA DE CÁLCULO (permanece a mesma) =====
  const PROMOCOES = { "2x2": [1400], "3x3": [1000], "4x4": [500], "5x5": [300], "6x6": [250], "7x7": [180], "9x9": [120], "10x10": [80], "15x15": [40], "20x20": [20] };
  const VALOR_PROMOCAO = 74.90;

  function temPromocao(largura, altura, qtd) {
    const formato1 = `${largura}x${altura}`;
    const formato2 = `${altura}x${largura}`;
    const p1 = PROMOCOES[formato1];
    const p2 = PROMOCOES[formato2];
    if (p1 && p1.includes(qtd)) return { formato: formato1, quantidades: p1 };
    if (p2 && p2.includes(qtd)) return { formato: formato2, quantidades: p2 };
    return null;
  }

  function calcularPreco(largura, altura, qtd) {
    const promocao = temPromocao(largura, altura, qtd);
    if (promocao) {
      return { quantidade: qtd, valor: VALOR_PROMOCAO.toFixed(2), promocao: true, formato_promocao: promocao.formato };
    }
    const LARGURA_BOBINA = 100, AREA_IMPRESSAO = 90, ACRESCIMO_INTERNO = 0.4, CUSTO_M2 = 75.00, VALOR_MINIMO = 45.00;
    const altura_calculo = altura + ACRESCIMO_INTERNO, largura_calculo = largura + ACRESCIMO_INTERNO;
    const colunas = Math.floor(AREA_IMPRESSAO / largura_calculo);
    const linhas = Math.ceil(qtd / colunas);
    const area_m2 = (LARGURA_BOBINA * (linhas * altura_calculo)) / 10000;
    const valor_final = Math.max(area_m2 * CUSTO_M2, VALOR_MINIMO);
    return { quantidade: qtd, valor: valor_final.toFixed(2), promocao: false };
  }

  // ===== NOVA LÓGICA DE PROCESSAMENTO EM LOTE =====
  // Usamos .map() para rodar a função calcularPreco para cada item da lista de quantidades
  const resultados = quantidades.map(qtd => calcularPreco(Number(largura_cm), Number(altura_cm), Number(qtd)));

  // Retorna a lista de resultados
  return response.status(200).json(resultados);
}