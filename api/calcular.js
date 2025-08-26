// Arquivo: /api/calcular.js

// A função principal que a Vercel executará
export default function handler(request, response) {
  // A API espera receber um corpo (body) com os parâmetros já extraídos pela IA
  const { largura_cm, altura_cm, quantidade } = request.body;

  // Validação para garantir que os dados chegaram
  if (largura_cm === undefined || altura_cm === undefined || quantidade === undefined) {
    // Se algo faltar, retorna um erro claro
    return response.status(400).json({ erro: "Parâmetros faltando. A API precisa de largura_cm, altura_cm e quantidade." });
  }

  // ===== AQUI ENTRA TODA A SUA LÓGICA DE CÁLCULO (EXATAMENTE COMO ANTES) =====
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
  // =================================================================================

  // Executa o cálculo com os números recebidos
  const resultado = calcularPreco(Number(largura_cm), Number(altura_cm), Number(quantidade));

  // Retorna o resultado da API em formato JSON, que o n8n vai receber
  return response.status(200).json(resultado);
}